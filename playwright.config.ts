import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
import { GATEWAY_PATH, GATEWAY_PORT } from "./e2e/gateway-port";
import { E2E_POW_BITS, MOCK_RELAY_PORT } from "./e2e/relay-port";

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
      env: {
        VITE_RELAYS: `ws://localhost:${MOCK_RELAY_PORT}`,
        VITE_POW_BITS: String(E2E_POW_BITS),
        VITE_POW_NEW_AUTHOR_BITS: String(E2E_POW_BITS + 2),
      },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "node e2e/gateway-server.mjs",
      port: GATEWAY_PORT,
      env: { GATEWAY_PORT: String(GATEWAY_PORT), GATEWAY_PATH },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
