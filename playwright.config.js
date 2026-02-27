import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Chrome Extension testing.
 * 
 * Key features:
 * - Chrome/Edge testing with extension loaded
 * - Parallel execution disabled (extensions don't work well with parallel workers)
 * - Screenshots and traces on failure
 */
export default defineConfig({
  testDir: './tests',
  
  // Extension testing requires serial execution
  fullyParallel: false,
  workers: 1,
  
  // Fail fast in CI
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list']
  ],
  
  use: {
    // Base URL for Jira testing (update with your Jira workspace)
    // baseURL: 'https://yourorg.atlassian.net',
    
    // Collect trace on failure
    trace: 'on-first-retry',
    
    // Screenshots on failure
    screenshot: 'only-on-failure',
    
    // Video on failure
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium-extension',
      use: { 
        ...devices['Desktop Chrome'],
        // Extension-specific launch options set per-test
        // (can't set globally due to dynamic extension path)
      },
    },
    
    {
      name: 'edge-extension',
      use: { 
        ...devices['Desktop Edge'],
        channel: 'msedge',
      },
    },
  ],
});
