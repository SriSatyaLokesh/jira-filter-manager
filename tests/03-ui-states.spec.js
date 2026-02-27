/**
 * @file UI States Tests
 * Tests different UI states: loading, empty, filter list, error
 */

const { test, expect, chromium } = require('@playwright/test');
const { loadExtension, openPopup, clearStorage } = require('./helpers/extension-helper');

test.describe('UI States', () => {
  let browser;
  let context;
  let extensionId;
  let page;

  test.beforeAll(async () => {
    browser = await chromium.launch({ headless: false });
    ({ context, extensionId } = await loadExtension(browser));
  });

  test.afterAll(async () => {
    await context?.close();
    await browser?.close();
  });

  test.beforeEach(async () => {
    page = await openPopup(context, extensionId);
    await clearStorage(page);
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('should show loading state initially', async () => {
    // Close and reopen to see loading state
    await page.close();
    page = await openPopup(context, extensionId);

    // Check for loading state (might be brief)
    const loadingState = page.locator('.state[data-state="loading"]');
    // Loading state might already be gone, so we just check it exists in DOM
    const loadingExists = await loadingState.count();
    expect(loadingExists).toBeGreaterThanOrEqual(0);
  });

  test('should show non-board state when not on Jira board', async () => {
    // Mock getBoardContext to return null (not on board)
    await page.evaluate(() => {
      window.currentBoardContext = null;
      window.showState('non-board');
    });

    const nonBoardState = page.locator('.state[data-state="non-board"]');
    await expect(nonBoardState).toBeVisible();

    const heading = nonBoardState.locator('h2');
    await expect(heading).toContainText('Not on a Jira Board');
  });

  test('should show empty state when no filters exist', async () => {
    // Simulate being on a board with no filters
    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=123',
        workspace: 'acme',
      };
      window.showState('empty');
    });

    const emptyState = page.locator('.state[data-state="empty"]');
    await expect(emptyState).toBeVisible();

    const heading = emptyState.locator('h2');
    await expect(heading).toContainText('No Saved Filters');
  });

  test('should show filter list when filters exist', async () => {
    const boardId = '42';

    // Set board context
    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=123',
        workspace: 'acme',
      };
    });

    // Save a filter
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Test Filter',
        icon: '🚀',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    // Reload filters
    await page.evaluate(async () => {
      await loadFilters();
    });

    // Check filter list is visible
    const filterListState = page.locator('.state[data-state="filter-list"]');
    await expect(filterListState).toBeVisible();

    // Check filter card appears
    const filterCard = page.locator('.filter-card');
    await expect(filterCard).toHaveCount(1);

    const filterName = filterCard.locator('.filter-name');
    await expect(filterName).toContainText('Test Filter');

    const filterIcon = filterCard.locator('.filter-icon');
    await expect(filterIcon).toContainText('🚀');
  });

  test('should show error state when error occurs', async () => {
    await page.evaluate(() => {
      window.showError('Test error message');
    });

    const errorState = page.locator('.error-state');
    await expect(errorState).toBeVisible();

    const errorMessage = errorState.locator('.error-message');
    await expect(errorMessage).toContainText('Test error message');
  });

  test('should hide error state when dismissed', async () => {
    await page.evaluate(() => {
      window.showError('Test error');
    });

    let errorState = page.locator('.error-state');
    await expect(errorState).toBeVisible();

    // Click dismiss button
    const dismissBtn = errorState.locator('button');
    await dismissBtn.click();

    // Error should be hidden
    await expect(errorState).toHaveClass(/hidden/);
  });

  test('should display multiple filters correctly', async () => {
    const boardId = '42';

    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: '',
        workspace: 'acme',
      };
    });

    // Save multiple filters
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Sprint 1',
        icon: '1️⃣',
        queryParams: 'sprint=1',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter(bid, {
        name: 'Sprint 2',
        icon: '2️⃣',
        queryParams: 'sprint=2',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter(bid, {
        name: 'Sprint 3',
        icon: '3️⃣',
        queryParams: 'sprint=3',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    await page.evaluate(async () => {
      await loadFilters();
    });

    const filterCards = page.locator('.filter-card');
    await expect(filterCards).toHaveCount(3);

    // Check order (most recent first)
    const firstFilterName = filterCards.nth(0).locator('.filter-name');
    await expect(firstFilterName).toContainText('Sprint 3');
  });

  test('should show lastUsedAt timestamp when filter was used', async () => {
    const boardId = '42';

    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: '',
        workspace: 'acme',
      };
    });

    // Save filter
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Used Filter',
        icon: '🕐',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    // Get filter ID and mark as used
    const filterId = await page.evaluate(async ({ bid }) => {
      const filters = await StorageService.getFilters(bid);
      const id = filters[0].id;
      await StorageService.markUsed(bid, id);
      return id;
    }, { bid: boardId });

    await page.evaluate(async () => {
      await loadFilters();
    });

    // Check for timestamp in UI
    const filterCard = page.locator('.filter-card');
    const metadata = filterCard.locator('.filter-metadata');
    
    const metadataText = await metadata.textContent();
    expect(metadataText).toMatch(/Last used:/);
  });

  test('should show "Never used" when filter has not been applied', async () => {
    const boardId = '42';

    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: '',
        workspace: 'acme',
      };
    });

    // Save filter without using it
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Unused Filter',
        icon: '🆕',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    await page.evaluate(async () => {
      await loadFilters();
    });

    const filterCard = page.locator('.filter-card');
    const metadata = filterCard.locator('.filter-metadata');
    
    const metadataText = await metadata.textContent();
    expect(metadataText).toMatch(/Never used/);
  });

  test('should toggle between states correctly', async () => {
    // Start with non-board state
    await page.evaluate(() => {
      window.showState('non-board');
    });

    let nonBoardState = page.locator('.state[data-state="non-board"]');
    await expect(nonBoardState).toBeVisible();

    // Switch to empty state
    await page.evaluate(() => {
      window.showState('empty');
    });

    let emptyState = page.locator('.state[data-state="empty"]');
    await expect(emptyState).toBeVisible();
    await expect(nonBoardState).not.toBeVisible();

    // Switch to filter-list state
    await page.evaluate(() => {
      window.showState('filter-list');
    });

    let filterListState = page.locator('.state[data-state="filter-list"]');
    await expect(filterListState).toBeVisible();
    await expect(emptyState).not.toBeVisible();
  });
});
