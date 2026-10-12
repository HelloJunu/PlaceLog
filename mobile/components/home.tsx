import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import NetInfo from "@react-native-community/netinfo";
import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import { uri } from "@/secret";

export default function HomePage() {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        NetInfo.addEventListener((internet) => {
            setIsConnected(internet.isConnected ?? false);
        });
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
      />
    </SafeAreaView>
    //   <WebView
    //     source={{ uri }}
    //   />
  );
}