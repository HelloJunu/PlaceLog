import ApolloSetting from "../settings/apollo-setting";
import DeviceSetting from "../settings/device-setting";
import Toast from "../components/toast";
import { Footer } from "./footer/footer";
import { HeaderGlobal } from "./header/header";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ApolloSetting>
      <DeviceSetting>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            minHeight: "100dvh",
          }}
        >
          <HeaderGlobal />
          {children}
          <Footer />
          <Toast />
        </div>
      </DeviceSetting>
    </ApolloSetting>
  );
}