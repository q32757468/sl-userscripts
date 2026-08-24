import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    monkey({
      entry: "src/main.ts",
      userscript: {
        name: "Bilibili Collection Progress",
        namespace: "sl-userscripts",
        description:
          "Save and restore playback progress for Bilibili video collections.",
        icon: "https://vitejs.dev/logo.svg",
        match: ["https://www.bilibili.com/video/*"],
      },
    }),
  ],
});
