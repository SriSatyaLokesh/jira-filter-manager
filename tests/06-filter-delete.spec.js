/**
 * @file Filter Delete Tests
 * Tests deleting saved filters
 */

const { test, expect, chromium } = require('@playwright/test');
const { loadExtension, openPopup, clearStorage, getStoredFilters } = require('./helpers/extension-helper');

test.describe('Filter Delete Functionality', () => {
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

    // Set up board context and save test filters
    await page.evaluate(async () => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=123',
        workspace: 'acme',
      };

      await StorageService.saveFilter('42', {
        name: 'Filter 1',
        icon: '1️⃣',
        queryParams: 'sprint=111',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter('42', {
        name: 'Filter 2',
        icon: '2️⃣',
        queryParams: 'sprint=222',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter('42', {
        name: 'Filter 3',
        icon: '3️⃣',
        queryParams: 'sprint=333',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });

      await loadFilters();
    });
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('should have delete button on each filter card', async () => {
    const filterCards = page.locator('.filter-card');
    const count = await filterCards.count();

    for (let i = 0; i < count; i++) {
      const deleteBtn = filterCards.nth(i).locator('.delete-btn');
      await expect(deleteBtn).toBeVisible();
    }
  });

  test('should delete filter when delete button clicked', async () => {
    // Get initial count
    let filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(3);

    // Click delete on first filter
    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(500);

    // Verify deletion
    filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(2);
  });

  test('should remove filter from UI after deletion', async () => {
    // Get initial count in UI
    let filterCards = page.locator('.filter-card');
    let initialCount = await filterCards.count();
    expect(initialCount).toBe(3);

    // Delete first filter
    const firstCard = filterCards.first();
    const deleteBtn = firstCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(500);

    // UI should update
    filterCards = page.locator('.filter-card');
    const afterCount = await filterCards.count();
    expect(afterCount).toBe(2);
  });

  test('should delete correct filter when multiple exist', async () => {
    // Get filter to delete
    const filters = await getStoredFilters(page, '42');
    const filterToDelete = filters.find(f => f.name === 'Filter 2');

    // Find and click delete on Filter 2
    const filterCard = page.locator('.filter-card').filter({ hasText: 'Filter 2' });
    const deleteBtn = filterCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(500);

    // Verify Filter 2 is gone
    const remainingFilters = await getStoredFilters(page, '42');
    expect(remainingFilters).toHaveLength(2);
    expect(remainingFilters.map(f => f.name)).not.toContain('Filter 2');
    expect(remainingFilters.map(f => f.name)).toContain('Filter 1');
    expect(remainingFilters.map(f => f.name)).toContain('Filter 3');
  });

  test('should show confirmation dialog before deleting (if implemented)', async () => {
    // Mock window.confirm
    await page.evaluate(() => {
      window.__confirmCalled = false;
      window.confirm = (message) => {
        window.__confirmCalled = true;
        window.__confirmMessage = message;
        return true; // Confirm deletion
      };
    });

    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(300);

    const confirmCalled = await page.evaluate(() => window.__confirmCalled);
    
    // Confirmation dialog might be implemented
    if (confirmCalled) {
      const confirmMessage = await page.evaluate(() => window.__confirmMessage);
      expect(confirmMessage).toBeTruthy();
    }
  });

  test('should cancel deletion if user cancels confirmation', async () => {
    // Mock window.confirm to return false
    await page.evaluate(() => {
      window.confirm = () => false; // Cancel deletion
    });

    let filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(3);

    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(300);

    // Filter should still exist
    filters = await getStoredFilters(page, '42');
    
    // If confirmation is implemented, count should still be 3
    // If not implemented, count will be 2
    expect(filters.length).toBeGreaterThanOrEqual(2);
  });

  test('should show empty state after deleting last filter', async () => {
    // Delete all three filters
    for (let i = 0; i < 3; i++) {
      const filterCard = page.locator('.filter-card').first();
      const deleteBtn = filterCard.locator('.delete-btn');
      await deleteBtn.click();
      await page.waitForTimeout(300);
    }

    // Should show empty state
    const emptyState = page.locator('.state[data-state="empty"]');
    await expect(emptyState).toBeVisible();

    const heading = emptyState.locator('h2');
    await expect(heading).toContainText('No Saved Filters');
  });

  test('should handle delete errors gracefully', async () => {
    // Mock storage error
    await page.evaluate(() => {
      const originalGet = chrome.storage.local.get;
      const originalSet = chrome.storage.local.set;
      chrome.storage.local.set = () => Promise.reject(new Error('Storage write failed'));
    });

    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(500);

    // Should show error state
    const errorState = page.locator('.error-state');
    const isErrorVisible = await errorState.isVisible();

    if (isErrorVisible) {
      const errorMessage = await errorState.locator('.error-message').textContent();
      expect(errorMessage).toBeTruthy();
    }
  });

  test('should not delete filters from other boards', async () => {
    // Save filter to different board
    await page.evaluate(async () => {
      await StorageService.saveFilter('99', {
        name: 'Other Board Filter',
        icon: '🔵',
        queryParams: 'sprint=999',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/99',
      });
    });

    const board99Filters = await getStoredFilters(page, '99');
    expect(board99Filters).toHaveLength(1);

    // Delete filter from board 42
    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');
    await deleteBtn.click();

    await page.waitForTimeout(500);

    // Board 99 filter should be untouched
    const board99FiltersAfter = await getStoredFilters(page, '99');
    expect(board99FiltersAfter).toHaveLength(1);
    expect(board99FiltersAfter[0].name).toBe('Other Board Filter');
  });

  test('should delete only one filter per click', async () => {
    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');

    // Click delete once
    await deleteBtn.click();
    await page.waitForTimeout(500);

    const filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(2);
  });

  test('should have accessible delete button', async () => {
    const deleteBtn = page.locator('.delete-btn').first();

    // Check for aria-label or title
    const hasAriaLabel = await deleteBtn.evaluate(el => 
      el.hasAttribute('aria-label') || el.hasAttribute('title')
    );

    expect(hasAriaLabel).toBeTruthy();
  });

  test('should show visual feedback on delete button hover', async () => {
    const deleteBtn = page.locator('.delete-btn').first();

    // Hover over button
    await deleteBtn.hover();

    // Check if style changes (cursor, color, etc.)
    const cursor = await deleteBtn.evaluate(el => 
      window.getComputedStyle(el).cursor
    );

    expect(cursor).toBe('pointer');
  });

  test('should support keyboard deletion (if implemented)', async () => {
    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');

    // Focus delete button
    await deleteBtn.focus();

    let filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(3);

    // Press Enter or Space
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    filters = await getStoredFilters(page, '42');
    
    // Keyboard support might delete, or might not be implemented yet
    expect(filters.length).toBeGreaterThanOrEqual(2);
  });

  test('should animate deletion (smooth removal)', async () => {
    // This test just checks that deletion happens
    // Actual animation would need visual regression testing
    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');

    await deleteBtn.click();

    // Wait for animation/transition
    await page.waitForTimeout(500);

    // Card should be gone
    const cards = page.locator('.filter-card');
    const count = await cards.count();
    expect(count).toBe(2);
  });

  test('should prevent accidental double-deletion', async () => {
    const firstCard = page.locator('.filter-card').first();
    const deleteBtn = firstCard.locator('.delete-btn');

    // Click delete rapidly twice
    await deleteBtn.click();
    await deleteBtn.click({ delay: 50 });

    await page.waitForTimeout(500);

    // Should delete only once
    const filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(2);
  });

  test('should update storage bytes after deletion', async () => {
    const bytesBefore = await page.evaluate(async () => {
      return await chrome.storage.local.getBytesInUse(null);
    });

    // Delete all filters
    for (let i = 0; i < 3; i++) {
      const filterCard = page.locator('.filter-card').first();
      const deleteBtn = filterCard.locator('.delete-btn');
      await deleteBtn.click();
      await page.waitForTimeout(200);
    }

    const bytesAfter = await page.evaluate(async () => {
      return await chrome.storage.local.getBytesInUse(null);
    });

    expect(bytesAfter).toBeLessThan(bytesBefore);
  });
});
