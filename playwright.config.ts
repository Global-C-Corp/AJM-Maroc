import { defineConfig, devices } from '@playwright/test'

/**
 * Tests de bout en bout (clavier, RTL, 404, thème clair). Le serveur doit tourner sur
 * E2E_BASE_URL (par défaut http://localhost:3000) avec des données (seed `--demo`).
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'off',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
})
