import { reactRouter } from "@react-router/dev/vite";
import stylex from "@stylexjs/unplugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [stylex.vite({ useCSSLayers: true }), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    port: 5111,
    strictPort: true,
  },
  preview: {
    port: 5111,
    strictPort: true,
  },
});
