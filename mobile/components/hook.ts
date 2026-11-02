import { useEffect, useState } from "react";
import type { ImageSourcePropType } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type TabKey = "place" | "settings";

export const TABS: {
  key: TabKey;
  label: string;
  icon: { active: ImageSourcePropType; inactive: ImageSourcePropType };
}[] = [
  {
    key: "place",
    label: "플레이스",
    icon: {
      active: require("../public/icons/location.png"),
      inactive: require("../public/icons/location.png"),
    },
  },
  {
    key: "settings",
    label: "내 설정",
    icon: {
      active: require("../public/icons/person.png"),
      inactive: require("../public/icons/person.png"),
    },
  },
];

export default function useHome() {
  const [isConnected, setIsConnected] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("place");
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });
    return unsubscribe;
  }, []);

  return {
    isConnected,
    activeTab,
    setActiveTab,
    bottomInset: insets.bottom,
  };
}