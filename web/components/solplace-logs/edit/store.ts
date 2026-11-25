import { create } from "zustand";
import { toImageUrl } from "@/commons/libraries/imageUrl";

export const MAX_CONTENT_LENGTH = 100;

export interface EditImage {
  id: string;
  src: string; // 화면에 보여줄 주소
  raw?: string; // 기존 사진: 서버에 저장된 원래 값 (수정할 때 그대로 돌려보냄)
  file?: File; // 새로 추가한 사진
}

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

// 새로 추가한 사진의 미리보기 주소 해제
const revoke = (images: EditImage[]) =>
  images.forEach((image) => {
    if (image.file) URL.revokeObjectURL(image.src);
  });

interface EditState {
  logId: string | null;
  images: EditImage[];
  isPickingLocation: boolean; // 지도 화면에 다녀오는 중인지

  init: (logId: string, rawImages: string[]) => void;
  startPickingLocation: () => void;
  finishPickingLocation: () => void;
  addImages: (files: File[]) => void;
  removeImage: (id: string) => void;
  reset: () => void;
}

export const useSolplaceLogsEditStore = create<EditState>((set, get) => ({
  logId: null,
  images: [],
  isPickingLocation: false,

  // 서버에 저장된 사진으로 시작 (화면용 주소와 원래 값을 같이 보관)
  init: (logId, rawImages) =>
    set({
      logId,
      images: rawImages.map((raw, index) => ({
        id: `origin-${index}`,
        src: toImageUrl(raw),
        raw,
      })),
      isPickingLocation: false,
    }),

  startPickingLocation: () => set({ isPickingLocation: true }),
  finishPickingLocation: () => set({ isPickingLocation: false }),

  addImages: (files) =>
    set((state) => ({
      images: [
        ...state.images,
        ...files.map((file) => ({
          id: createId(),
          src: URL.createObjectURL(file),
          file,
        })),
      ],
    })),

  removeImage: (id) => {
    const target = get().images.find((image) => image.id === id);
    if (target?.file) URL.revokeObjectURL(target.src);

    set((state) => ({
      images: state.images.filter((image) => image.id !== id),
    }));
  },

  reset: () => {
    revoke(get().images);
    set({ logId: null, images: [], isPickingLocation: false });
  },
}));