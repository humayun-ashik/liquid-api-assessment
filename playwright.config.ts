import { defineConfig } from '@playwright/test';
import { apiBaseUrl, requestTimeoutMs } from './src/config/config';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: requestTimeoutMs,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: apiBaseUrl,
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },
});
