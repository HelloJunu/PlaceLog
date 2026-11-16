"use client";

import { useState } from "react";
import { useDeviceSetting } from "@/commons/settings/device-setting/hook";

const TESTS: [string, string, Record<string, unknown>?][] = [
  ["설정 열기", "openDeviceSettings"],
  ["노치 투명 ON", "toggleNotchTransparent", { enabled: true }],
  ["노치 투명 OFF", "toggleNotchTransparent", { enabled: false }],
  ["핀치줌 ON", "togglePinchZoom", { enabled: true }],
  ["핀치줌 OFF", "togglePinchZoom", { enabled: false }],
  ["권한 상태", "fetchDevicePermissionsForStatusSet"],
  ["위치 요청", "fetchDeviceLocationForLatLngSet"],
];

export default function DeviceApiTest() {
  const { fetchApp } = useDeviceSetting();
  const [text, setText] = useState("");

  return (
    <div style={{ padding: "1rem" }}>
      {TESTS.map(([label, query, variables]) => (
        <button
          key={label}
          type="button"
          style={{ margin: "0.25rem" }}
          onClick={() =>
            fetchApp(query, variables)
              .then((data) => setText(JSON.stringify(data)))
              .catch((error) => setText(String(error)))
          }
        >
          {label}
        </button>
      ))}
      <pre style={{ whiteSpace: "pre-wrap" }}>{text}</pre>
    </div>
  );
}