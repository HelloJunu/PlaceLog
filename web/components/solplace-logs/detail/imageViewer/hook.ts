"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties } from "react";
import {
  VIEWPORT_LOCKED,
  VIEWPORT_ZOOMABLE,
  setViewport,
} from "@/commons/utils/viewport";
import { useDeviceSetting } from "@/commons/settings/device-setting/hook";
import { useBackInterceptor } from "@/commons/settings/routing-setting/hook";

type Phase = "loading" | "ready" | "closing";

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

// 방금 바꾼 화면이 실제로 그려진 뒤로 넘기기 (다음 틱)
const afterPaint = async () => {
  await nextFrame();
  await nextFrame();
};

// 앱이 레이아웃을 바꿔서 웹뷰 크기가 실제로 바뀔 때까지 기다림 (resize 또는 시간 초과)
const waitForResize = (timeout = 600) =>
  new Promise<void>((resolve) => {
    let timer: ReturnType<typeof setTimeout>;

    const done = () => {
      clearTimeout(timer);
      window.removeEventListener("resize", done);
      resolve();
    };

    timer = setTimeout(done, timeout);
    window.addEventListener("resize", done);
  });

interface Params {
  startIndex: number;
  onClose: () => void;
}

export default function useImageViewer({ startIndex, onClose }: Params) {
  const { fetchApp } = useDeviceSetting();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<Phase>("loading");
  const [topInset, setTopInset] = useState(0); // 앱이 알려 주는 노치 높이(px)
  const [anchor, setAnchor] = useState({ x: 0, y: 0, scale: 1 });

  const notchOnRef = useRef(false); // 앱의 노치를 투명으로 바꿔 둔 상태인지
  const closingRef = useRef(false);

  // ───────── 열기: 로딩 → (다음 틱) 노치 삭제 → 크기 변경 대기 → (다음 틱) 보여주기 ─────────
  useEffect(() => {
    let cancelled = false;

    (async () => {
      await afterPaint(); // 로딩 화면이 먼저 그려지도록 다음 틱으로 넘김
      if (cancelled) return;

      try {
        const resized = waitForResize(); // 요청 전에 등록해야 놓치지 않아요
        const result = await fetchApp<{ enabled: boolean; topInset: number }>(
          "toggleNotchTransparent",
          { enabled: true }
        );
        notchOnRef.current = true;
        setTopInset(result.topInset ?? 0);
        await resized;
      } catch {
        // 앱이 아니면(PC 브라우저) 노치 처리 없이 바로 진행
      }
      if (cancelled) return;

      await nextFrame(); // 레이아웃이 자리 잡은 다음 틱에 내용을 보여줌
      if (cancelled) return;
      if (closingRef.current) return; // 열리는 중에 닫기가 시작됐으면 보여주지 않음

      setViewport(VIEWPORT_ZOOMABLE); // 풀스크린에서만 핀치줌 허용
      setPhase("ready");
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchApp]);

  // ───────── 닫기: 로딩으로 덮기 → 핀치줌 잠금 → 노치 복구 → 크기 변경 대기 → 닫기 ─────────
  const requestClose = useCallback(async () => {
    if (closingRef.current) return;
    closingRef.current = true;

    setPhase("closing"); // 검은 로딩 화면으로 덮음
    setViewport(VIEWPORT_LOCKED); // 핀치줌 잠금 (확대된 상태도 원래대로)
    await afterPaint();

    if (notchOnRef.current) {
      try {
        const resized = waitForResize();
        await fetchApp("toggleNotchTransparent", { enabled: false });
        notchOnRef.current = false;
        await resized;
      } catch {
        // 복구 실패는 아래 정리 코드가 한 번 더 시도
      }
    }

    onClose();
  }, [fetchApp, onClose]);

  useBackInterceptor(() => {
    requestClose();
    
    return true;
  });

  // 화면이 사라질 때(닫기 버튼 외에 페이지 이동 등)에도 반드시 원래대로
  useEffect(() => {
    return () => {
      setViewport(VIEWPORT_LOCKED);

      if (notchOnRef.current) {
        notchOnRef.current = false;
        fetchApp("toggleNotchTransparent", { enabled: false }).catch(() => {});
      }
    };
  }, [fetchApp]);

  // 클릭한 사진부터 보이게 시작 위치 맞추기
  useLayoutEffect(() => {
    if (phase !== "ready") return;

    const el = scrollerRef.current;
    if (el) el.scrollLeft = startIndex * el.clientWidth;
  }, [phase, startIndex]);

  // 열려 있는 동안 뒤 화면 스크롤 막기
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // 확대했을 때도 ✕ 버튼이 화면에 보이도록 보이는 영역(visualViewport)을 따라감
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const update = () =>
      setAnchor({ x: vv.offsetLeft, y: vv.offsetTop, scale: vv.scale });

    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);

    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  // PC: Esc로 닫기, 방향키로 사진 넘기기
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        requestClose();
        return;
      }

      const el = scrollerRef.current;
      if (!el) return;

      if (e.key === "ArrowRight") {
        el.scrollBy({ left: el.clientWidth, behavior: "smooth" });
      } else if (e.key === "ArrowLeft") {
        el.scrollBy({ left: -el.clientWidth, behavior: "smooth" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [requestClose]);

  const controlsStyle: CSSProperties | undefined =
    anchor.scale > 1
      ? {
          transform: `translate(${anchor.x}px, ${anchor.y}px) scale(${1 / anchor.scale})`,
        }
      : undefined;

  return { phase, scrollerRef, topInset, controlsStyle, requestClose };
}