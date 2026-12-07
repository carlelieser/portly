import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
import { MOCK_RELAY_PORT } from "./e2e/relay-port";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node e2e/mock-relay.mjs",
      port: MOCK_RELAY_PORT,
      env: { MOCK_RELAY_PORT: String(MOCK_RELAY_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
      port: PORT,
      env: { VITE_RELAYS: `ws://localhost:${MOCK_RELAY_PORT}` },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
