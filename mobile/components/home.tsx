import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import NetInfo from "@react-native-community/netinfo";
import { useEffect, useState } from "react";
import { Image } from "react-native";
import { uri } from "@/secret";

export default function HomePage() {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
      const unsubscribe = NetInfo.addEventListener((s) => {
        setIsConnected(s.isConnected ?? false);
      });
      
      return unsubscribe;
    }, []);

    if (!isConnected) return (
        <Image
            source={require("../public/images/offline.png")}
            style={{ flex: 1, width: "100%", height: "100%" }}
            resizeMode="contain"
        />
    );

  return (
    <SafeAreaView style={{ backgroundColor: "black", flex: 1 }} edges={["top"]} >
      <StatusBar style="auto" />
      <WebView
        source={{ uri }}
        style={{ flex: 1 }}
        injectedJavaScriptBeforeContentLoaded={`
          (function () {
            const send = (type, args) =>
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ type, args: args.map(String) })
              );
            console.log = (...a) => send("log", a);
            console.error = (...a) => send("error", a);
            window.onerror = (m) => send("error", [m]);
          })();
          true;
        `}
        onMessage={(e) => console.log("[WEB]", e.nativeEvent.data)}
      />
    </SafeAreaView>
  );
}