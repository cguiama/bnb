import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: true,
    allowedHosts: ["involvement-daniel-crawford-continuously.trycloudflare.com"],
  },
});
