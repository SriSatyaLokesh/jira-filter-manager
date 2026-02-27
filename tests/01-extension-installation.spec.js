/**
 * @file Extension Installation & Loading Tests
 * Tests that the extension loads correctly and all components are present
 */

const { test, expect, chromium } = require('@playwright/test');
const { loadExtension, openPopup } = require('./helpers/extension-helper');

test.describe('Extension Installation', () => {
  let browser;
  let context;
  let extensionId;

  test.beforeAll(async () => {
    browser = await chromium.launch({ headless: false });
    ({ context, extensionId } = await loadExtension(browser));
  });

  test.afterAll(async () => {
    await context?.close();
    await browser?.close();
  });

  test('should load extension successfully', async () => {
    expect(extensionId).toBeTruthy();
    expect(extensionId).toMatch(/^[a-z]{32}$/); // Chrome extension ID format
  });

  test('should have valid manifest', async () => {
    const page = await openPopup(context, extensionId);
    
    // Check manifest is accessible
    const manifestURL = `chrome-extension://${extensionId}/manifest.json`;
    const manifestPage = await context.newPage();
    await manifestPage.goto(manifestURL);
    
    const manifestText = await manifestPage.textContent('pre');
    const manifest = JSON.parse(manifestText);
    
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name).toBe('Jira-Filter-Manager');
    expect(manifest.permissions).toContain('storage');
    expect(manifest.permissions).toContain('activeTab');
    
    await manifestPage.close();
    await page.close();
  });

  test('should load popup.html', async () => {
    const page = await openPopup(context, extensionId);
    
    const title = await page.title();
    expect(title).toBeTruthy();
    
    await page.close();
  });

  test('should have all required files', async () => {
    const page = await openPopup(context, extensionId);
    
    // Check popup elements exist
    const container = page.locator('#container');
    await expect(container).toBeVisible();
    
    const header = page.locator('header h1');
    await expect(header).toBeVisible();
    
    await page.close();
  });

  test('should inject content script on Jira pages', async () => {
    // Create a page that matches Jira URL pattern
    const jiraPage = await context.newPage();
    
    // Navigate to a mock Jira-like page
    await jiraPage.goto('https://example.atlassian.net/jira/software/c/projects/TEST/boards/42');
    
    // Wait a bit for content script injection
    await jiraPage.waitForTimeout(500);
    
    // Check if content script is loaded by testing message handler
    const hasHandler = await jiraPage.evaluate(() => {
      return typeof chrome !== 'undefined' && 
             typeof chrome.runtime !== 'undefined' &&
             typeof chrome.runtime.onMessage !== 'undefined';
    });
    
    expect(hasHandler).toBeTruthy();
    
    await jiraPage.close();
  });

  test('should have background service worker', async () => {
    const workers = context.serviceWorkers();
    expect(workers.length).toBeGreaterThan(0);
    
    const backgroundWorker = workers.find(w => 
      w.url().includes('background.js')
    );
    
    expect(backgroundWorker).toBeTruthy();
  });
});
