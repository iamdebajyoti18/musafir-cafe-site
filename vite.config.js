import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8000, // Development server
    host: true, // Expose on local network
  },
  preview: {
    port: 8080, // Preview server
  },
});
