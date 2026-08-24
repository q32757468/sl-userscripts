import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

export default defineConfig({
  plugins: [
    monkey({
      entry: "src/main.ts",
      userscript: {
        name: "OpenClash Custom Template Default",
        namespace: "sl-userscripts",
        description:
          "Fill the default URL when the OpenClash custom template field appears.",
        match: [
          "http://*/cgi-bin/luci/admin/services/openclash/config-subscribe-edit/*",
          "https://*/cgi-bin/luci/admin/services/openclash/config-subscribe-edit/*",
        ],
      },
    }),
  ],
});
