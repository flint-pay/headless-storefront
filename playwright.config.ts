import { defineConfig, devices } from '@playwright/test';
import { browserEnvironment } from './tests/browser/support/browser-environment.ts';

// Render the real storefront against in-memory fixtures and a Stripe.js stub.
const localPort = Number(process.env.LOCAL_STATE_PORT ?? 4190);

export default defineConfig({
  testDir: 'tests/browser/local',
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 8_000 },
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${localPort}`,
    launchOptions: {
      env: browserEnvironment(),
      // Block non-loopback DNS lookups even if a fixture omits a route stub.
      args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'],
    },
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  webServer: {
    command: 'node tests/browser/support/local-server.ts',
    url: `http://localhost:${localPort}/__health`,
    reuseExistingServer: false,
    timeout: 20_000,
    env: { LOCAL_STATE_PORT: String(localPort) },
  },
});
