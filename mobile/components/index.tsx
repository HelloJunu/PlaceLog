import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Image } from "react-native";
import useHome from "./hook";
import { styles } from "./styles";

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
      <WebView
        key={webKey}
        ref={webviewRef}
        source={{ uri: webUrl }}
        style={styles.webview}
        onMessage={handleMessage}
      />
    </SafeAreaView>
  );
}