import ApolloSetting from "../settings/apollo-setting";
import AuthSetting from "../settings/auth-setting";
import DeviceSetting from "../settings/device-setting";
import RoutingSetting from "../settings/routing-setting";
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
          <RoutingSetting>
            <AuthSetting>{children}</AuthSetting>
          </RoutingSetting>
          <Footer />
          <Toast />
        </div>
      </DeviceSetting>
    </ApolloSetting>
  );
}