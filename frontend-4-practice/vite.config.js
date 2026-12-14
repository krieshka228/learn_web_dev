import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import fakeServer from "./server/server.js";
export default defineConfig({
  plugins: [react(), fakeServer()],
});
