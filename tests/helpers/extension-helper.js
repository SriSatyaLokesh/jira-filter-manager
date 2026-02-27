/**
 * Extension test helpers for Playwright
 * Provides utilities for loading and testing Chrome extensions
 */

const path = require('path');

/**
 * Load the extension in a browser context
 * @param {import('@playwright/test').Browser} browser
 * @returns {Promise<{context: BrowserContext, extensionId: string}>}
 */
async function loadExtension(browser) {
  const extensionPath = path.resolve(__dirname, '../..');
  
  const context = await browser.newContext({
    // Load extension
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
    ],
  });

  // Wait for background service worker to be ready
  let [background] = context.serviceWorkers();
  if (!background) {
    background = await context.waitForEvent('serviceworker');
  }

  // Extract extension ID from background worker URL
  const extensionId = background.url().split('/')[2];

  return { context, extensionId, background };
}

/**
 * Open the extension popup
 * @param {BrowserContext} context
 * @param {string} extensionId
 * @returns {Promise<Page>}
 */
async function openPopup(context, extensionId) {
  const popupURL = `chrome-extension://${extensionId}/popup.html`;
  const page = await context.newPage();
  await page.goto(popupURL);
  await page.waitForLoadState('networkidle');
  return page;
}

/**
 * Mock chrome.storage.local for testing
 * @param {Page} page
 */
async function mockChromeStorage(page) {
  await page.addInitScript(() => {
    const storage = {};
    
    window.chrome = window.chrome || {};
    window.chrome.storage = {
      local: {
        get: (keys) => Promise.resolve(storage),
        set: (data) => {
          Object.assign(storage, data);
          return Promise.resolve();
        },
        remove: (keys) => {
          if (Array.isArray(keys)) {
            keys.forEach(key => delete storage[key]);
          } else {
            delete storage[keys];
          }
          return Promise.resolve();
        },
        clear: () => {
          Object.keys(storage).forEach(key => delete storage[key]);
          return Promise.resolve();
        },
        getBytesInUse: () => Promise.resolve(JSON.stringify(storage).length),
      },
    };

    // Expose storage for test inspection
    window.__testStorage = storage;
  });
}

/**
 * Create a mock Jira board page
 * @param {BrowserContext} context
 * @param {string} boardId
 * @param {string} queryParams
 * @returns {Promise<Page>}
 */
async function createMockJiraPage(context, boardId = '42', queryParams = 'sprint=123&assignee=abc') {
  const page = await context.newPage();
  
  const jiraURL = `https://acme.atlassian.net/jira/software/c/projects/ENG/boards/${boardId}${queryParams ? '?' + queryParams : ''}`;
  
  await page.goto('about:blank');
  await page.addInitScript((url) => {
    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: new URL(url),
      writable: true,
    });
  }, jiraURL);

  return page;
}

/**
 * Wait for an element with timeout
 * @param {Page} page
 * @param {string} selector
 * @param {number} timeout
 */
async function waitForElement(page, selector, timeout = 5000) {
  await page.waitForSelector(selector, { timeout, state: 'visible' });
}

/**
 * Get stored filters from chrome.storage
 * @param {Page} page
 * @param {string} boardId
 */
async function getStoredFilters(page, boardId) {
  return await page.evaluate(async (bid) => {
    const data = await chrome.storage.local.get('filters');
    return data.filters?.[bid] || [];
  }, boardId);
}

/**
 * Clear all extension storage
 * @param {Page} page
 */
async function clearStorage(page) {
  await page.evaluate(async () => {
    await chrome.storage.local.clear();
  });
}

module.exports = {
  loadExtension,
  openPopup,
  mockChromeStorage,
  createMockJiraPage,
  waitForElement,
  getStoredFilters,
  clearStorage,
};
