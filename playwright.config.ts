import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4567",
    url: "http://127.0.0.1:4567/",
  },
  use: {
    baseURL: "http://127.0.0.1:4567",
    channel: "chrome",
    trace: "retain-on-failure",
  },
  reporter: "list",
});
