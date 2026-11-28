import type { ComponentType, RefAttributes } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewProps } from "react-native-webview";
import { Image } from "react-native";
import useHome from "./hook";
import { styles } from "./styles";

// 타입 정의가 서로 맞지 않아서, 같은 컴포넌트를 올바른 타입으로 다시 선언 (동작은 그대로)
const AppWebView = WebView as unknown as ComponentType<
  WebViewProps & RefAttributes<WebView>
>;

export default function Home() {
  const { isConnected, webviewRef, handleMessage, webUrl, webKey, screen } =
    useHome();

  if (!isConnected) {
    return (
      <Image
        source={require("../assets/images/offline.png")}
        style={styles.offline}
        resizeMode="contain"
      />
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: screen.backgroundColor }]}
      edges={screen.edges}
    >
      <StatusBar style={screen.statusBarStyle} />
      <AppWebView
        key={webKey}
        ref={webviewRef}
        source={{ uri: webUrl }}
        style={styles.webview}
        onMessage={handleMessage}
      />
    </SafeAreaView>
  );
}