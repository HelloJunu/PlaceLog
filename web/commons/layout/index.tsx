import { Footer } from "./footer/footer";
import { HeaderGlobal } from "./header/header";
import Toast from "../components/toast";
import DeviceSetting from "../settings/device-setting";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DeviceSetting>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          minHeight: "100vh",
        }}
      >
        <HeaderGlobal />
        {children}
        <Footer />
        <Toast />
      </div>
    </DeviceSetting>
  );
}