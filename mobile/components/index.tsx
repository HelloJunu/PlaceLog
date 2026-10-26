import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Image, Pressable, Text, View } from "react-native";
import { uri } from "@/secret";
import useHome, { TABS } from "./hook";
import { ACTIVE_COLOR, INACTIVE_COLOR, styles } from "./styles";

export default function Home() {
  const { isConnected, activeTab, setActiveTab, bottomInset } = useHome();

  if (!isConnected) {
    return (
      <Image
        source={require("../../assets/images/offline.png")}
        style={styles.offline}
        resizeMode="contain"
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <WebView source={{ uri }} style={styles.webview} />

      <View style={[styles.footer, { paddingBottom: bottomInset }]}>
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          const color = active ? ACTIVE_COLOR : INACTIVE_COLOR;

          return (
            <Pressable
              key={tab.key}
              style={styles.tab}
              onPress={() => setActiveTab(tab.key)}
            >
              <Image
                source={active ? tab.icon.active : tab.icon.inactive}
                style={styles.icon}
                resizeMode="contain"
              />
              <Text
                style={[
                  styles.label,
                  { color, fontWeight: active ? "700" : "400" },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}