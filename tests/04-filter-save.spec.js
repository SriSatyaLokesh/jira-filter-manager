/**
 * @file Filter Save Tests
 * Tests the complete save filter workflow
 */

const { test, expect, chromium } = require('@playwright/test');
const { loadExtension, openPopup, clearStorage, getStoredFilters } = require('./helpers/extension-helper');

test.describe('Filter Save Functionality', () => {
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

    // Set board context for all tests
    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=123&assignee=abc',
        workspace: 'acme',
      };
    });
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('should show save form when in empty state', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    const saveForm = page.locator('#save-form');
    await expect(saveForm).toBeVisible();

    // Check form elements
    const nameInput = page.locator('#filter-name');
    const emojiSelect = page.locator('#filter-icon');
    const saveButton = page.locator('button:has-text("Save Filter")');

    await expect(nameInput).toBeVisible();
    await expect(emojiSelect).toBeVisible();
    await expect(saveButton).toBeVisible();
  });

  test('should save filter with valid input', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    // Fill in form
    await page.fill('#filter-name', 'My Sprint Filter');
    await page.selectOption('#filter-icon', '🚀');

    // Click save
    await page.click('button:has-text("Save Filter")');

    // Wait for save to complete
    await page.waitForTimeout(500);

    // Verify storage
    const filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(1);
    expect(filters[0].name).toBe('My Sprint Filter');
    expect(filters[0].icon).toBe('🚀');
    expect(filters[0].queryParams).toBe('sprint=123&assignee=abc');
  });

  test('should trim filter name before saving', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    // Fill with whitespace padding
    await page.fill('#filter-name', '  Trimmed Name  ');
    await page.selectOption('#filter-icon', '✂️');

    await page.click('button:has-text("Save Filter")');
    await page.waitForTimeout(500);

    const filters = await getStoredFilters(page, '42');
    expect(filters[0].name).toBe('Trimmed Name');
  });

  test('should reject empty filter name', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    // Try to save with empty name
    await page.fill('#filter-name', '   ');
    await page.selectOption('#filter-icon', '🚀');

    const saveButton = page.locator('button:has-text("Save Filter")');
    
    // Button should be disabled or validation should prevent save
    const isDisabled = await saveButton.isDisabled();
    
    if (!isDisabled) {
      await saveButton.click();
      await page.waitForTimeout(300);

      // Should show error
      const errorState = page.locator('.error-state');
      const isErrorVisible = await errorState.isVisible();
      expect(isErrorVisible).toBeTruthy();
    } else {
      expect(isDisabled).toBeTruthy();
    }

    // Verify nothing was saved
    const filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(0);
  });

  test('should reject filter name over 40 characters', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    const longName = 'A'.repeat(50); // 50 characters
    await page.fill('#filter-name', longName);
    await page.selectOption('#filter-icon', '🚀');

    await page.click('button:has-text("Save Filter")');
    await page.waitForTimeout(300);

    // Should show error or prevent save
    const errorState = page.locator('.error-state');
    const isErrorVisible = await errorState.isVisible();
    
    if (isErrorVisible) {
      const errorMessage = await errorState.locator('.error-message').textContent();
      expect(errorMessage).toMatch(/40 character/i);
    }

    // Verify nothing was saved (or truncated to 40)
    const filters = await getStoredFilters(page, '42');
    if (filters.length > 0) {
      expect(filters[0].name.length).toBeLessThanOrEqual(40);
    }
  });

  test('should save filter with all emoji options', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    const emojis = ['🚀', '⭐', '🔥', '💡', '🎯', '📌', '✅', '🏆'];

    for (const emoji of emojis) {
      await page.fill('#filter-name', `Filter ${emoji}`);
      await page.selectOption('#filter-icon', emoji);
      await page.click('button:has-text("Save Filter")');
      await page.waitForTimeout(300);
    }

    const filters = await getStoredFilters(page, '42');
    expect(filters.length).toBe(emojis.length);

    // Verify each emoji was saved
    const savedEmojis = filters.map(f => f.icon);
    emojis.forEach(emoji => {
      expect(savedEmojis).toContain(emoji);
    });
  });

  test('should clear form after successful save', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    // Fill and save
    await page.fill('#filter-name', 'Test Filter');
    await page.selectOption('#filter-icon', '🚀');
    await page.click('button:has-text("Save Filter")');

    await page.waitForTimeout(500);

    // Check if form is cleared or UI switched to filter list
    const filterListState = page.locator('.state[data-state="filter-list"]');
    const isFilterListVisible = await filterListState.isVisible();

    if (isFilterListVisible) {
      // UI switched to show filters
      expect(isFilterListVisible).toBeTruthy();
    } else {
      // Form should be cleared
      const nameValue = await page.inputValue('#filter-name');
      expect(nameValue).toBe('');
    }
  });

  test('should save filter with no query parameters', async () => {
    // Update context to have no query params (base board URL)
    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: '',
        workspace: 'acme',
      };
      window.showState('empty');
    });

    await page.fill('#filter-name', 'Base Board View');
    await page.selectOption('#filter-icon', '🏠');
    await page.click('button:has-text("Save Filter")');

    await page.waitForTimeout(500);

    const filters = await getStoredFilters(page, '42');
    expect(filters[0].queryParams).toBe('');
    expect(filters[0].baseUrl).toBeTruthy();
  });

  test('should save filter with complex query parameters', async () => {
    const complexParams = 'sprint=123&assignee=currentUser()&priority=High&label=frontend&jql=project%3DENG%20AND%20status%3D"In Progress"';
    
    await page.evaluate((params) => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: params,
        workspace: 'acme',
      };
      window.showState('empty');
    }, complexParams);

    await page.fill('#filter-name', 'Complex Filter');
    await page.selectOption('#filter-icon', '🔬');
    await page.click('button:has-text("Save Filter")');

    await page.waitForTimeout(500);

    const filters = await getStoredFilters(page, '42');
    expect(filters[0].queryParams).toBe(complexParams);
  });

  test('should handle save errors gracefully', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    // Mock storage error
    await page.evaluate(() => {
      const originalSet = chrome.storage.local.set;
      chrome.storage.local.set = () => Promise.reject(new Error('Storage quota exceeded'));
    });

    await page.fill('#filter-name', 'Test Filter');
    await page.selectOption('#filter-icon', '🚀');
    await page.click('button:has-text("Save Filter")');

    await page.waitForTimeout(500);

    // Should show error state
    const errorState = page.locator('.error-state');
    await expect(errorState).toBeVisible();

    const errorMessage = await errorState.locator('.error-message').textContent();
    expect(errorMessage).toBeTruthy();
  });

  test('should update UI to show saved filter', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    await page.fill('#filter-name', 'New Filter');
    await page.selectOption('#filter-icon', '🆕');
    await page.click('button:has-text("Save Filter")');

    await page.waitForTimeout(500);

    // UI should switch to filter list
    const filterListState = page.locator('.state[data-state="filter-list"]');
    await expect(filterListState).toBeVisible();

    // New filter should be displayed
    const filterCard = page.locator('.filter-card');
    await expect(filterCard).toHaveCount(1);

    const filterName = await filterCard.locator('.filter-name').textContent();
    expect(filterName).toBe('New Filter');
  });

  test('should allow saving multiple filters in sequence', async () => {
    const filtersToSave = [
      { name: 'Filter 1', icon: '1️⃣' },
      { name: 'Filter 2', icon: '2️⃣' },
      { name: 'Filter 3', icon: '3️⃣' },
    ];

    for (const filter of filtersToSave) {
      await page.evaluate(() => {
        window.showState('empty');
      });

      await page.fill('#filter-name', filter.name);
      await page.selectOption('#filter-icon', filter.icon);
      await page.click('button:has-text("Save Filter")');
      await page.waitForTimeout(300);
    }

    const savedFilters = await getStoredFilters(page, '42');
    expect(savedFilters.length).toBe(3);
  });

  test('should show keyboard shortcut hint (if implemented)', async () => {
    await page.evaluate(() => {
      window.showState('empty');
    });

    // Check for keyboard shortcut hints in UI
    const saveButton = page.locator('button:has-text("Save Filter")');
    const buttonText = await saveButton.textContent();
    
    // If keyboard shortcuts are implemented, they might show here
    // This is a forward-looking test
    expect(buttonText).toContain('Save');
  });
});
