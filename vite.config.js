import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev: forward /api calls to the Express server on port 5000.
// Production (Vercel): /api is handled by the serverless function in /api.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:5000" } },
});
