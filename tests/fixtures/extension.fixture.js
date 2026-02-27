import { test as base, chromium } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Custom Playwright fixture for Chrome extension testing.
 *
 * Usage in tests:
 *   import { test, expect } from './fixtures/extension.fixture.js';
 *
 *   test('filter save flow', async ({ extensionPage, context }) => {
 *     // extensionPage is pre-loaded with extension
 *     // context has extension loaded
 *   });
 */
export const test = base.extend({
  /**
   * Creates a browser context with the extension loaded.
   */
  context: async ({ }, use) => {
    const extensionPath = path.resolve(__dirname, '../../'); // Project root

    const context = await chromium.launchPersistentContext('', {
      headless: false, // Extensions don't work in headless
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
        '--no-sandbox',
      ],
    });

    await use(context);
    await context.close();
  },

  /**
   * Opens a new page with extension loaded.
   */
  extensionPage: async ({ context }, use) => {
    const page = await context.newPage();
    await use(page);
  },

  /**
   * Gets the extension ID for accessing extension pages.
   * The ID is dynamic and assigned by Chrome on load.
   */
  extensionId: async ({ context }, use) => {
    // Extension service worker page has a special URL pattern
    let [background] = context.serviceWorkers();
    if (!background) {
      background = await context.waitForEvent('serviceworker');
    }

    const extensionId = background.url().split('/')[2];
    await use(extensionId);
  },

  /**
   * Opens the extension popup directly.
   */
  popupPage: async ({ context, extensionId }, use) => {
    const popupUrl = `chrome-extension://${extensionId}/popup.html`;
    const page = await context.newPage();
    await page.goto(popupUrl);
    await use(page);
  },
});

export { expect } from '@playwright/test';
