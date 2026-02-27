import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "host",
      remotes: {
        mfe1: {
          type: "module",
          name: "mfe1",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "mfe1",
          shareScope: "default",
        },
        lib: {
          type: "module",
          name: "lib",
          entry: "http://localhost:5003/remoteEntry.js",
          entryGlobalName: "lib",
          shareScope: "default",
        },
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: "^18.0.0",
        },
        "react-dom": {
          singleton: true,
          requiredVersion: "^18.0.0",
        },
      },
    }),
  ],

  server: {
    port: 3000,
    host: "localhost",
    hmr: {
      port: 3000,
      host: "localhost",
    },
    watch: {
      usePolling: true,
      interval: 100,
    },
  },

  build: {
    target: "esnext",
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      external: [],
      output: {
        format: "esm",
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
      },
    },
  },
});
