import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#fff",
    },
    webview: {
        flex: 1,
    },
    offline: {
        flex: 1,
        width: "100%",
        height: "100%",
    },
    footer: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#ddd",
    },
    tab: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        paddingVertical: 10,
    },
    label: {
        fontSize: 11,
    },
    icon: {
        width: 24,
        height: 24,
    },
});

export const ACTIVE_COLOR = "#111";
export const INACTIVE_COLOR = "#aaa";