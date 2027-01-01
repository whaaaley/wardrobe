import { defineConfig } from '@playwright/test'

// Each pair in a real browser, from the page as scripts/build made it. tests/tries.ts serves its own pages, and says where in PAGES.
const pages = process.env.PAGES

export default defineConfig({
  testDir: 'tests',
  outputDir: 'build/browser',
  fullyParallel: true,
  timeout: 15_000,
  use: { baseURL: pages ?? 'http://localhost:4492' },
  webServer: pages ? undefined : { command: 'pnpm exec vite preview --port 4492 --strictPort', port: 4492 },
})
