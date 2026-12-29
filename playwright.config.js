import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4188 --strictPort",
    url: "http://127.0.0.1:4188",
  },
  use: {
    baseURL: "http://127.0.0.1:4188",
    launchOptions: {
      executablePath: process.env.CHROME_PATH,
      args: ["--enable-unsafe-swiftshader"],
    },
  },
  workers: 1,
});
