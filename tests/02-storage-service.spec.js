/**
 * @file Storage Service Tests
 * Tests chrome.storage.local operations and StorageService module
 */

const { test, expect, chromium } = require('@playwright/test');
const { loadExtension, openPopup, clearStorage, getStoredFilters } = require('./helpers/extension-helper');

test.describe('Storage Service', () => {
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

  test('should save filter to storage', async () => {
    const boardId = '42';
    const filter = {
      name: 'Test Filter',
      icon: '🚀',
      queryParams: 'sprint=123&assignee=abc',
      baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
    };

    // Call StorageService.saveFilter
    await page.evaluate(async ({ bid, f }) => {
      await StorageService.saveFilter(bid, f);
    }, { bid: boardId, f: filter });

    // Verify storage
    const filters = await getStoredFilters(page, boardId);
    
    expect(filters).toHaveLength(1);
    expect(filters[0].name).toBe('Test Filter');
    expect(filters[0].icon).toBe('🚀');
    expect(filters[0].queryParams).toBe('sprint=123&assignee=abc');
    expect(filters[0].id).toBeTruthy(); // Auto-generated UUID
    expect(filters[0].createdAt).toBeTruthy();
    expect(filters[0].lastUsedAt).toBeNull();
  });

  test('should namespace filters by boardId', async () => {
    const board1 = '42';
    const board2 = '99';

    // Save filter to board 1
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Board 1 Filter',
        icon: '🔵',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: board1 });

    // Save filter to board 2
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Board 2 Filter',
        icon: '🔴',
        queryParams: 'sprint=456',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/99',
      });
    }, { bid: board2 });

    // Verify isolation
    const filters1 = await getStoredFilters(page, board1);
    const filters2 = await getStoredFilters(page, board2);

    expect(filters1).toHaveLength(1);
    expect(filters2).toHaveLength(1);
    expect(filters1[0].name).toBe('Board 1 Filter');
    expect(filters2[0].name).toBe('Board 2 Filter');
  });

  test('should retrieve filters for specific board', async () => {
    const boardId = '42';

    // Save multiple filters
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Filter 1',
        icon: '1️⃣',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter(bid, {
        name: 'Filter 2',
        icon: '2️⃣',
        queryParams: 'sprint=456',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    // Retrieve filters
    const filters = await page.evaluate(async ({ bid }) => {
      return await StorageService.getFilters(bid);
    }, { bid: boardId });

    expect(filters).toHaveLength(2);
    expect(filters[0].name).toBe('Filter 2'); // Most recent first
    expect(filters[1].name).toBe('Filter 1');
  });

  test('should delete filter by ID', async () => {
    const boardId = '42';

    // Save two filters
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Keep This',
        icon: '✅',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
      await StorageService.saveFilter(bid, {
        name: 'Delete This',
        icon: '❌',
        queryParams: 'sprint=456',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    // Get filter ID to delete
    let filters = await getStoredFilters(page, boardId);
    const filterIdToDelete = filters.find(f => f.name === 'Delete This').id;

    // Delete filter
    await page.evaluate(async ({ bid, fid }) => {
      await StorageService.deleteFilter(bid, fid);
    }, { bid: boardId, fid: filterIdToDelete });

    // Verify deletion
    filters = await getStoredFilters(page, boardId);
    expect(filters).toHaveLength(1);
    expect(filters[0].name).toBe('Keep This');
  });

  test('should mark filter as used', async () => {
    const boardId = '42';

    // Save filter
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Test Filter',
        icon: '🕐',
        queryParams: 'sprint=123',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    // Get filter ID
    let filters = await getStoredFilters(page, boardId);
    const filterId = filters[0].id;
    expect(filters[0].lastUsedAt).toBeNull();

    // Mark as used
    await page.evaluate(async ({ bid, fid }) => {
      await StorageService.markUsed(bid, fid);
    }, { bid: boardId, fid: filterId });

    // Verify lastUsedAt is set
    filters = await getStoredFilters(page, boardId);
    expect(filters[0].lastUsedAt).toBeTruthy();
    expect(typeof filters[0].lastUsedAt).toBe('number');
  });

  test('should handle empty board gracefully', async () => {
    const boardId = '999';

    const filters = await page.evaluate(async ({ bid }) => {
      return await StorageService.getFilters(bid);
    }, { bid: boardId });

    expect(filters).toEqual([]);
  });

  test('should generate unique UUIDs for filters', async () => {
    const boardId = '42';

    // Save multiple filters
    await page.evaluate(async ({ bid }) => {
      for (let i = 0; i < 5; i++) {
        await StorageService.saveFilter(bid, {
          name: `Filter ${i}`,
          icon: '🔢',
          queryParams: `sprint=${i}`,
          baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
        });
      }
    }, { bid: boardId });

    const filters = await getStoredFilters(page, boardId);
    const ids = filters.map(f => f.id);

    // Check all IDs are unique
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(5);

    // Check UUID format (RFC 4122)
    ids.forEach(id => {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    });
  });

  test('should handle storage quota monitoring', async () => {
    const boardId = '42';

    // Check initial quota
    const initialBytes = await page.evaluate(async () => {
      return await chrome.storage.local.getBytesInUse(null);
    });

    expect(initialBytes).toBeGreaterThanOrEqual(0);

    // Save filter and check bytes increased
    await page.evaluate(async ({ bid }) => {
      await StorageService.saveFilter(bid, {
        name: 'Test Filter',
        icon: '📊',
        queryParams: 'sprint=123&assignee=abc&priority=High',
        baseUrl: 'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
      });
    }, { bid: boardId });

    const afterBytes = await page.evaluate(async () => {
      return await chrome.storage.local.getBytesInUse(null);
    });

    expect(afterBytes).toBeGreaterThan(initialBytes);
  });
});
