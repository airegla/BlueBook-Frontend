// Nombre: vite.config.js
// Ruta: frontend/vite.config.js
// Qué hace: configura React/Vite y el proxy /api hacia el backend Express.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
