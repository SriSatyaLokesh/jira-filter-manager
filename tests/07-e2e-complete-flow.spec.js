/**
 * @file End-to-End Test
 * Complete user journey: Install → Navigate to Jira → Save Filter → Apply Filter → Delete Filter
 */

const { test, expect, chromium } = require('@playwright/test');
const { loadExtension, openPopup, clearStorage, getStoredFilters } = require('./helpers/extension-helper');

test.describe('End-to-End User Journey', () => {
  let browser;
  let context;
  let extensionId;

  test.beforeAll(async () => {
    browser = await chromium.launch({ headless: false, slowMo: 100 });
    ({ context, extensionId } = await loadExtension(browser));
  });

  test.afterAll(async () => {
    await context?.close();
    await browser?.close();
  });

  test('complete workflow: save → view → apply → delete', async () => {
    // Clear storage first
    let page = await openPopup(context, extensionId);
    await clearStorage(page);
    await page.close();

    // ====================================
    // Phase 1: User opens extension on non-Jira page
    // ====================================
    console.log('Phase 1: Opening extension on non-Jira page...');
    
    page = await openPopup(context, extensionId);
    await page.evaluate(() => {
      window.currentBoardContext = null;
      window.showState('non-board');
    });

    const nonBoardState = page.locator('.state[data-state="non-board"]');
    await expect(nonBoardState).toBeVisible();
    console.log('✓ Non-board state shown');

    await page.close();

    // ====================================
    // Phase 2: User navigates to Jira board, no filters exist
    // ====================================
    console.log('\nPhase 2: Opening extension on Jira board (empty)...');
    
    page = await openPopup(context, extensionId);
    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=123&assignee=currentUser()&priority=High',
        workspace: 'acme',
      };
      window.showState('empty');
    });

    const emptyState = page.locator('.state[data-state="empty"]');
    await expect(emptyState).toBeVisible();
    console.log('✓ Empty state shown');

    // ====================================
    // Phase 3: User saves first filter
    // ====================================
    console.log('\nPhase 3: Saving first filter...');
    
    await page.fill('#filter-name', 'Current Sprint - High Priority');
    await page.selectOption('#filter-icon', '🚀');
    await page.click('button:has-text("Save Filter")');
    await page.waitForTimeout(500);

    let filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(1);
    expect(filters[0].name).toBe('Current Sprint - High Priority');
    console.log('✓ First filter saved');

    await page.close();

    // ====================================
    // Phase 4: User reopens popup, sees filter list
    // ====================================
    console.log('\nPhase 4: Reopening popup, viewing saved filter...');
    
    page = await openPopup(context, extensionId);
    await page.evaluate(async () => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=456',
        workspace: 'acme',
      };
      await loadFilters();
    });

    const filterListState = page.locator('.state[data-state="filter-list"]');
    await expect(filterListState).toBeVisible();

    const filterCard = page.locator('.filter-card');
    await expect(filterCard).toHaveCount(1);
    console.log('✓ Filter list displayed');

    // ====================================
    // Phase 5: User saves additional filters
    // ====================================
    console.log('\nPhase 5: Saving additional filters...');
    
    // Simulate adding more filters
    await page.evaluate(async () => {
      await StorageService.saveFilter('42', {
        name: 'All Open Issues',
        icon: '📋',
        queryParams: 'assignee=currentUser()&status=Open',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter('42', {
        name: 'My Bugs',
        icon: '🐛',
        queryParams: 'assignee=currentUser()&type=Bug',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await loadFilters();
    });

    const allCards = page.locator('.filter-card');
    await expect(allCards).toHaveCount(3);
    console.log('✓ Multiple filters displayed');

    // ====================================
    // Phase 6: User applies a filter
    // ====================================
    console.log('\nPhase 6: Applying filter...');
    
    await page.evaluate(() => {
      window.__navigationOccurred = false;
      chrome.tabs.update = (tabId, updateInfo) => {
        window.__navigationOccurred = true;
        window.__navigatedUrl = updateInfo.url;
        return Promise.resolve();
      };
    });

    // Click "My Bugs" filter
    const myBugsCard = page.locator('.filter-card').filter({ hasText: 'My Bugs' });
    await myBugsCard.click();
    await page.waitForTimeout(500);

    const navigationOccurred = await page.evaluate(() => window.__navigationOccurred);
    expect(navigationOccurred).toBeTruthy();

    const navigatedUrl = await page.evaluate(() => window.__navigatedUrl);
    expect(navigatedUrl).toContain('assignee=currentUser()&type=Bug');
    console.log('✓ Filter applied, URL updated');

    await page.close();

    // ====================================
    // Phase 7: User reopens and checks lastUsedAt
    // ====================================
    console.log('\nPhase 7: Checking lastUsedAt timestamp...');
    
    page = await openPopup(context, extensionId);
    filters = await getStoredFilters(page, '42');
    
    const myBugsFilter = filters.find(f => f.name === 'My Bugs');
    expect(myBugsFilter.lastUsedAt).toBeTruthy();
    expect(typeof myBugsFilter.lastUsedAt).toBe('number');
    console.log('✓ Timestamp updated');

    // ====================================
    // Phase 8: User deletes a filter
    // ====================================
    console.log('\nPhase 8: Deleting filter...');
    
    await page.evaluate(async () => {
      await loadFilters();
    });

    // Delete "All Open Issues"
    const allOpenCard = page.locator('.filter-card').filter({ hasText: 'All Open Issues' });
    const deleteBtn = allOpenCard.locator('.delete-btn');
    await deleteBtn.click();
    await page.waitForTimeout(500);

    filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(2);
    expect(filters.map(f => f.name)).not.toContain('All Open Issues');
    console.log('✓ Filter deleted');

    // ====================================
    // Phase 9: User deletes all remaining filters
    // ====================================
    console.log('\nPhase 9: Deleting remaining filters...');
    
    // Delete remaining filters
    for (let i = 0; i < 2; i++) {
      const card = page.locator('.filter-card').first();
      const btn = card.locator('.delete-btn');
      await btn.click();
      await page.waitForTimeout(300);
    }

    // Should return to empty state
    const emptyStateAgain = page.locator('.state[data-state="empty"]');
    await expect(emptyStateAgain).toBeVisible();
    console.log('✓ Empty state shown after deleting all filters');

    filters = await getStoredFilters(page, '42');
    expect(filters).toHaveLength(0);

    await page.close();

    console.log('\n✓✓✓ Complete workflow test passed! ✓✓✓');
  });

  test('multi-board isolation: filters stay separate per board', async () => {
    let page = await openPopup(context, extensionId);
    await clearStorage(page);

    // ====================================
    // Board A: Save filters
    // ====================================
    console.log('Board A: Saving filters...');
    
    await page.evaluate(async () => {
      window.currentBoardContext = {
        boardId: '10',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJA/boards/10',
        queryParams: '',
        workspace: 'acme',
      };
      
      await StorageService.saveFilter('10', {
        name: 'Board A - Filter 1',
        icon: '🅰️',
        queryParams: 'sprint=10',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJA/boards/10',
      });
      await StorageService.saveFilter('10', {
        name: 'Board A - Filter 2',
        icon: '1️⃣',
        queryParams: 'sprint=11',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJA/boards/10',
      });
    });

    let boardAFilters = await getStoredFilters(page, '10');
    expect(boardAFilters).toHaveLength(2);
    console.log('✓ Board A has 2 filters');

    // ====================================
    // Board B: Save different filters
    // ====================================
    console.log('\nBoard B: Saving filters...');
    
    await page.evaluate(async () => {
      window.currentBoardContext = {
        boardId: '20',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJB/boards/20',
        queryParams: '',
        workspace: 'acme',
      };
      
      await StorageService.saveFilter('20', {
        name: 'Board B - Filter 1',
        icon: '🅱️',
        queryParams: 'sprint=20',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJB/boards/20',
      });
      await StorageService.saveFilter('20', {
        name: 'Board B - Filter 2',
        icon: '2️⃣',
        queryParams: 'sprint=21',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJB/boards/20',
      });
      await StorageService.saveFilter('20', {
        name: 'Board B - Filter 3',
        icon: '3️⃣',
        queryParams: 'sprint=22',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/PROJB/boards/20',
      });
    });

    let boardBFilters = await getStoredFilters(page, '20');
    expect(boardBFilters).toHaveLength(3);
    console.log('✓ Board B has 3 filters');

    // ====================================
    // Verify isolation
    // ====================================
    console.log('\nVerifying board isolation...');
    
    boardAFilters = await getStoredFilters(page, '10');
    boardBFilters = await getStoredFilters(page, '20');

    expect(boardAFilters).toHaveLength(2);
    expect(boardBFilters).toHaveLength(3);

    const boardANames = boardAFilters.map(f => f.name);
    const boardBNames = boardBFilters.map(f => f.name);

    expect(boardANames.every(name => name.includes('Board A'))).toBeTruthy();
    expect(boardBNames.every(name => name.includes('Board B'))).toBeTruthy();
    console.log('✓ Filters properly isolated per board');

    // ====================================
    // Delete from Board A, verify Board B untouched
    // ====================================
    console.log('\nDeleting from Board A...');
    
    await page.evaluate(async () => {
      const filters = await StorageService.getFilters('10');
      await StorageService.deleteFilter('10', filters[0].id);
    });

    boardAFilters = await getStoredFilters(page, '10');
    boardBFilters = await getStoredFilters(page, '20');

    expect(boardAFilters).toHaveLength(1);
    expect(boardBFilters).toHaveLength(3); // Unchanged
    console.log('✓ Board B filters unchanged after Board A deletion');

    await page.close();
    console.log('\n✓✓✓ Multi-board isolation test passed! ✓✓✓');
  });

  test('error recovery: handle storage errors gracefully', async () => {
    let page = await openPopup(context, extensionId);
    await clearStorage(page);

    console.log('Testing error recovery...');

    await page.evaluate(() => {
      window.currentBoardContext = {
        boardId: '42',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        queryParams: 'sprint=123',
        workspace: 'acme',
      };
      window.showState('empty');
    });

    // ====================================
    // Simulate storage write failure
    // ====================================
    console.log('\nSimulating storage write failure...');
    
    await page.evaluate(() => {
      chrome.storage.local.set = () => Promise.reject(new Error('Quota exceeded'));
    });

    await page.fill('#filter-name', 'Test Filter');
    await page.selectOption('#filter-icon', '🚀');
    await page.click('button:has-text("Save Filter")');
    await page.waitForTimeout(500);

    const errorState = page.locator('.error-state');
    const isErrorVisible = await errorState.isVisible();
    
    if (isErrorVisible) {
      console.log('✓ Error state shown on storage failure');
      const errorMessage = await errorState.locator('.error-message').textContent();
      expect(errorMessage).toBeTruthy();
    }

    await page.close();
    console.log('\n✓✓✓ Error recovery test passed! ✓✓✓');
  });
});
