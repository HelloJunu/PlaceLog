const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// 루트(PlaceLog)의 hostDev.json을 읽을 수 있게 허용
config.watchFolders = [path.resolve(__dirname, "..")];

// web 폴더는 감시/번들 대상에서 제외 (느려짐 방지)
config.resolver.blockList = [/[\\/]web[\\/].*/];

module.exports = config;