import { defineConfig, type BrowserName } from "@playwright/test";

const baseURL = "http://127.0.0.1:4174/audi-global-digital-experience/";
const engines: BrowserName[] = ["chromium", "firefox", "webkit"];

export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  fullyParallel: true,
  workers: 3,
  reporter: [["line"], ["html", { open: "never" }]],
  use: {
    baseURL,
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: engines.map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  webServer: {
    command:
      "npm run preview -- --host 127.0.0.1 --port 4174 --strictPort --base /audi-global-digital-experience/",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
