import { test, expect } from './fixtures/extension.fixture.js';

/**
 * Example test suite for Jira-Filter-Manager extension.
 *
 * These tests demonstrate:
 * - Extension loading
 * - Popup interaction
 * - Storage verification
 * - Content script communication
 *
 * NOTE: Update JIRA_BOARD_URL with your actual Jira workspace before running.
 */

// Replace with your Jira board URL for testing
const JIRA_BOARD_URL = 'https://nwfbr.atlassian.net/jira/software/c/projects/CPM/boards/650';

test.describe('Extension Installation', () => {
  test('should load extension successfully', async ({ context, extensionId }) => {
    expect(extensionId).toBeTruthy();
    expect(extensionId).toMatch(/^[a-z]{32}$/); // Chrome extension IDs are 32 lowercase letters
  });

  test('should have manifest and icons', async ({ extensionPage, extensionId }) => {
    // Check manifest is accessible
    const manifestResponse = await extensionPage.goto(`chrome-extension://${extensionId}/manifest.json`);
    expect(manifestResponse?.status()).toBe(200);

    const manifest = await manifestResponse?.json();
    expect(manifest?.name).toBe('Jira-Filter-Manager');
    expect(manifest?.version).toBeTruthy();
  });
});

test.describe('Popup UI', () => {
  test('should render popup on non-Jira page', async ({ popupPage }) => {
    // When not on a Jira board, popup should show empty state
    await expect(popupPage.locator('body')).toBeVisible();

    // Check for expected empty state message (update selector based on actual implementation)
    // Example:
    // await expect(popupPage.locator('text=Navigate to a Jira board')).toBeVisible();
  });

  test('should handle storage read on popup open', async ({ popupPage }) => {
    // Popup should read from chrome.storage.local without errors
    const errors = [];
    popupPage.on('pageerror', err => errors.push(err));

    await popupPage.waitForLoadState('networkidle');

    expect(errors).toHaveLength(0);
  });
});

test.describe('Storage Operations', () => {
  test('should initialize with empty storage', async ({ context, extensionPage }) => {
    // Check storage is empty on fresh install
    const storageData = await extensionPage.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.get('filters', (data) => resolve(data));
      });
    });

    expect(storageData.filters).toBeUndefined();
  });

  test('should save filter to storage', async ({ extensionPage }) => {
    // Simulate saving a filter
    const testFilter = {
      filters: {
        '42': [
          {
            id: 'test-filter-id',
            name: 'Test Sprint',
            icon: '🚀',
            queryParams: 'sprint=123&assignee=abc',
            baseUrl: 'https://test.atlassian.net/jira/software/c/projects/TEST/boards/42',
            createdAt: Date.now(),
            lastUsedAt: null,
          }
        ]
      }
    };

    await extensionPage.evaluate((data) => {
      return new Promise((resolve) => {
        chrome.storage.local.set(data, () => resolve());
      });
    }, testFilter);

    // Verify storage
    const stored = await extensionPage.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.get('filters', (data) => resolve(data));
      });
    });

    expect(stored.filters['42']).toHaveLength(1);
    expect(stored.filters['42'][0].name).toBe('Test Sprint');
  });

  test('should clear storage', async ({ extensionPage }) => {
    // Clear all storage
    await extensionPage.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.clear(() => resolve());
      });
    });

    const cleared = await extensionPage.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.get(null, (data) => resolve(data));
      });
    });

    expect(Object.keys(cleared)).toHaveLength(0);
  });
});

test.describe('Content Script', () => {
  test.skip('should inject content script on Jira page', async ({ extensionPage }) => {
    // Skip by default - requires valid Jira URL
    // Update JIRA_BOARD_URL constant and remove .skip to enable

    await extensionPage.goto(JIRA_BOARD_URL);
    await extensionPage.waitForLoadState('networkidle');

    // Check if content script injected by looking for a marker
    // (You'll need to add a marker in your actual content.js for testing)
    const hasContentScript = await extensionPage.evaluate(() => {
      return window.__JIRA_FILTER_MANAGER_LOADED__ === true;
    });

    expect(hasContentScript).toBe(true);
  });

  test.skip('should extract board context from URL', async ({ extensionPage }) => {
    // Skip by default - requires valid Jira URL

    await extensionPage.goto(JIRA_BOARD_URL);
    await extensionPage.waitForLoadState('networkidle');

    // Send message to content script to get board context
    const context = await extensionPage.evaluate(() => {
      return new Promise((resolve) => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          chrome.tabs.sendMessage(
            tabs[0].id,
            { type: 'GET_BOARD_CONTEXT' },
            (response) => resolve(response)
          );
        });
      });
    });

    expect(context.payload).toBeTruthy();
    expect(context.payload.boardId).toBeTruthy();
  });
});

test.describe('Filter Apply Flow', () => {
  test.skip('should navigate to saved filter URL', async ({ extensionPage, context }) => {
    // Skip by default - requires valid Jira URL and saved filter

    // Set up a saved filter
    const testFilter = {
      filters: {
        '42': [
          {
            id: 'test-id',
            name: 'My Sprint',
            icon: '🚀',
            queryParams: 'sprint=456&assignee=currentUser()',
            baseUrl: JIRA_BOARD_URL.split('?')[0],
            createdAt: Date.now(),
            lastUsedAt: null,
          }
        ]
      }
    };

    await extensionPage.evaluate((data) => {
      return new Promise((resolve) => {
        chrome.storage.local.set(data, () => resolve());
      });
    }, testFilter);

    // Navigate to board
    await extensionPage.goto(JIRA_BOARD_URL);

    // Open popup and click filter (implementation-specific selectors needed)
    // This is a placeholder - update with actual popup interaction
    const popupUrl = `chrome-extension://${await extensionPage.evaluate(() => chrome.runtime.id)}/popup.html`;
    const popup = await context.newPage();
    await popup.goto(popupUrl);

    // Click filter
    // await popup.click('[data-filter-id="test-id"]');

    // Verify URL changed
    await extensionPage.waitForTimeout(1000); // Wait for navigation
    const currentUrl = extensionPage.url();
    expect(currentUrl).toContain('sprint=456');
    expect(currentUrl).toContain('assignee=currentUser()');
  });
});
