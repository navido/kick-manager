const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  // Each test boots a full WebGL game without a GPU, so it needs time.
  timeout: process.env.CI ? 240_000 : 120_000,
  // CI draws in software and can need more than the default 5 s for one screen.
  expect: { timeout: process.env.CI ? 30_000 : 5_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  forbidOnly: !!process.env.CI,
  // One retry on the slow CI machines. A test that needs it is reported as "flaky".
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'en-GB', // the game follows the browser language
    launchOptions: {
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
});
