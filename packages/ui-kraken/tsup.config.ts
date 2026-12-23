import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2022",
  // Optional native peers are loaded with try / catch `require` probes.
  // They must stay external: bundling them drags `expo-modules-core` into
  // `dist` and breaks consumers who have not installed them.
  external: [
    "react",
    "react-native",
    "react-native-reanimated",
    "tamagui",
    "@tamagui/core",
    /^@expo\/ui(\/.*)?$/,
    "expo-image-picker",
    "expo-web-browser",
  ],
});
