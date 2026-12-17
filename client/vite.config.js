import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const server = "http://localhost:4000";

export default defineConfig({
  plugins: [react()],
  build: { outDir: "../dist", emptyOutDir: true },
  server: {
    proxy: { "/api": server, "/img": server, "/style.css": server, "/classic.html": server, "/app.js": server, "/mobile.js": server, "/mobile.css": server },
  },
});
