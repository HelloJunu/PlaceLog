import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Image } from "react-native";
import useHome from "./hook";
import { styles } from "./styles";

export default function Home() {
  const {
    isConnected,
    webviewRef,
    handleMessage,
    webUrl,
    webKey,
    isNotchTransparent,
    webViewProps,
  } = useHome();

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
    // 노치 투명: 위쪽 안전 영역을 없애서 웹이 노치 뒤까지 그려지게 함
    <SafeAreaView
      style={styles.safeArea}
      edges={isNotchTransparent ? [] : ["top"]}
    >
      <StatusBar style={isNotchTransparent ? "light" : "dark"} />
      <WebView
        key={webKey}
        ref={webviewRef}
        source={{ uri: webUrl }}
        style={styles.webview}
        onMessage={handleMessage}
        {...webViewProps}
      />
    </SafeAreaView>
  );
}