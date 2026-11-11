import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Image } from "react-native";
import { uri } from "@/secret";
import useHome from "./hook";
import { styles } from "./styles";

export default function Home() {
  const { isConnected, webviewRef, handleMessage } = useHome();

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
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <WebView
        ref={webviewRef}
        source={{ uri }}
        style={styles.webview}
        onMessage={handleMessage}
      />
    </SafeAreaView>
  );
}