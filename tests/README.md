# Playwright Test Suite for Jira Filter Manager

Comprehensive automated tests for the Jira Filter Manager Chrome Extension.

## Test Coverage

### 1. Extension Installation (`01-extension-installation.spec.js`)
- ✅ Extension loads successfully
- ✅ Manifest validation
- ✅ Popup HTML loads
- ✅ Required UI elements present
- ✅ Content script injection on Jira pages
- ✅ Background service worker running

### 2. Storage Service (`02-storage-service.spec.js`)
- ✅ Save filters to chrome.storage.local
- ✅ Board-level namespacing (filters isolated by boardId)
- ✅ Retrieve filters for specific board
- ✅ Delete filters by ID
- ✅ Mark filters as used (lastUsedAt timestamp)
- ✅ Handle empty boards gracefully
- ✅ Generate unique UUIDs (RFC 4122 format)
- ✅ Storage quota monitoring

### 3. UI States (`03-ui-states.spec.js`)
- ✅ Loading state
- ✅ Non-board state (not on Jira board)
- ✅ Empty state (no saved filters)
- ✅ Filter list state (displays saved filters)
- ✅ Error state (with dismissal)
- ✅ State transitions
- ✅ Multiple filter display
- ✅ Timestamp rendering (lastUsedAt vs "Never used")

### 4. Filter Save (`04-filter-save.spec.js`)
- ✅ Save form visibility
- ✅ Valid input saves correctly
- ✅ Filter name trimming
- ✅ Empty name rejection
- ✅ 40-character limit enforcement
- ✅ All emoji options work
- ✅ Form clears after save
- ✅ Save with no query parameters
- ✅ Save with complex query parameters
- ✅ Error handling on save failure
- ✅ UI updates after save
- ✅ Sequential saves

### 5. Filter Apply (`05-filter-apply.spec.js`)
- ✅ Filter cards are clickable
- ✅ Correct URL construction with query params
- ✅ URL construction without query params
- ✅ lastUsedAt timestamp update on apply
- ✅ Loading state during navigation
- ✅ Multiple filter clicks
- ✅ Navigation error handling
- ✅ Keyboard navigation (Enter key)
- ✅ Visual feedback on click
- ✅ Filter order preservation
- ✅ Popup auto-closes after navigation
- ✅ Rapid click handling (debouncing check)

### 6. Filter Delete (`06-filter-delete.spec.js`)
- ✅ Delete button visibility
- ✅ Filter deletion from storage
- ✅ UI removal after deletion
- ✅ Correct filter deletion in multi-filter scenario
- ✅ Confirmation dialog (if implemented)
- ✅ Cancel deletion
- ✅ Empty state after deleting last filter
- ✅ Delete error handling
- ✅ Board isolation (no cross-board deletion)
- ✅ Single deletion per click
- ✅ Accessible delete button
- ✅ Visual feedback on hover
- ✅ Keyboard deletion support
- ✅ Smooth deletion animation
- ✅ Prevent accidental double-deletion
- ✅ Storage bytes reduction after deletion

### 7. End-to-End Complete Flow (`07-e2e-complete-flow.spec.js`)
- ✅ **Complete workflow**: Save → View → Apply → Delete
  - Non-board state
  - Empty state (first visit)
  - Save first filter
  - Reopen and view filter list
  - Save additional filters
  - Apply filter (URL navigation)
  - Check lastUsedAt timestamp
  - Delete individual filter
  - Delete all filters → return to empty state
  
- ✅ **Multi-board isolation**
  - Save filters to Board A
  - Save filters to Board B
  - Verify complete isolation
  - Delete from Board A, verify Board B untouched
  
- ✅ **Error recovery**
  - Storage write failure handling
  - Graceful error state display

## Running Tests

### Setup

Install dependencies:

```bash
npm install
npx playwright install chromium
```

### Run All Tests

```bash
npm test
```

or

```bash
npx playwright test
```

### Run Specific Test File

```bash
npx playwright test tests/01-extension-installation.spec.js
```

### Run in UI Mode (Interactive)

```bash
npm run test:ui
# or
npx playwright test --ui
```

Great for debugging and seeing tests run step-by-step.

### Run in Headed Mode (Browser Visible)

```bash
npx playwright test --headed

Runs all tests in headed mode (required for extensions) and generates HTML report.

### Watch Mode

```bash
npm run test:watch
```

Reruns tests on file changes.

### Debug Mode

```bash
npm run test:debug
```

Runs tests with Playwright Inspector for step-by-step debugging.

## Test Structure

```
tests/
├── fixtures/
│   └── extension.fixture.js  # Custom Playwright fixture for extensions
├── example.spec.js            # Core test suite
└── README.md                  # This file
```

### Custom Fixtures

The `extension.fixture.js` provides specialized fixtures:

| Fixture | Type | Description |
|---------|------|-------------|
| `context` | BrowserContext | Browser with extension loaded |
| `extensionPage` | Page | New page with extension active |
| `extensionId` | string | Dynamic extension ID |
| `popupPage` | Page | Extension popup directly opened |

### Example Usage

```js
import { test, expect } from './fixtures/extension.fixture.js';

test('my extension test', async ({ popupPage, extensionId }) => {
  // popupPage is already loaded with popup.html
  // extensionId is available for forming extension:// URLs
  
  await expect(popupPage.locator('h1')).toHaveText('My Filters');
});
```

## Test Categories

### 1. Extension Installation

Validates:
- Extension loads successfully
- Extension ID is valid format
- Manifest is accessible
- Icons are present

### 2. Popup UI

Validates:
- Popup renders without errors
- Empty state shown on non-Jira pages
- Storage reads don't throw errors
- UI updates after storage changes

### 3. Storage Operations

Validates:
- Fresh install has empty storage
- Filters can be saved
- Filters can be read
- Filters can be deleted
- Storage can be cleared

### 4. Content Script (Skipped Until Implementation)

Validates:
- Content script injects on Jira pages
- Board context extracted from URL
- Message passing works

### 5. Filter Apply Flow (Skipped Until Implementation)

Validates:
- Clicking filter navigates to correct URL
- Query params preserved exactly
- `lastUsedAt` timestamp updated

## Skipped Tests

Tests marked `.skip` require:
- Actual Jira Cloud board access
- Extension implementation (manifest.json, popup.js, content.js)

To enable:
1. Update `JIRA_BOARD_URL` in `example.spec.js`
2. Implement extension files
3. Remove `.skip` from test

## Debugging Tips

### Extension Not Loading

Check:
- `manifest.json` exists in project root
- Manifest is valid JSON
- Required files referenced in manifest exist

### Content Script Not Injecting

Check:
- `content.js` exists
- `manifest.json` has `content_scripts` entry
- URL matches `matches` pattern in manifest
- Browser console for errors

### Storage Tests Failing

Check:
- Extension has `storage` permission in manifest
- `chrome.storage.local` API usage is correct
- No conflicting storage keys from other extensions

### Popup Tests Failing

Check:
- `popup.html` exists
- `popup.js` is loaded in popup.html
- No JavaScript errors in popup console
- Popup isn't blocked by CSP

## CI/CD Integration

For GitHub Actions or other CI:

```yaml
- name: Install dependencies
  run: npm ci

- name: Install Playwright browsers
  run: npx playwright install --with-deps chromium

- name: Run tests
  run: npm test
```

Note: Extensions require headed mode, so CI needs a display server (Xvfb on Linux).

## Writing New Tests

### Template

```js
import { test, expect } from './fixtures/extension.fixture.js';

test.describe('Feature Name', () => {
  test('should do something', async ({ popupPage }) => {
    // Arrange
    const testData = { /* ... */ };
    
    // Act
    await popupPage.click('.some-button');
    
    // Assert
    await expect(popupPage.locator('.result')).toHaveText('Expected');
  });
});
```

### Best Practices

1. **Use descriptive test names**: `should save filter when name and icon provided`
2. **Isolate tests**: Each test should be independent
3. **Clean up storage**: Clear storage after tests that modify it
4. **Use fixtures**: Leverage custom fixtures instead of setup code
5. **Avoid hard waits**: Use `waitForSelector` instead of `waitForTimeout`

## Troubleshooting

### Test Timeout

Increase timeout in test:

```js
test('slow test', async ({ popupPage }) => {
  test.setTimeout(60000); // 60 seconds
  // ...
});
```

### Flaky Tests

Common causes:
- Race conditions (use `waitFor` methods)
- Uncleared storage between tests
- Extension reload timing
- Network-dependent operations

### Extension Console Logs

Access logs during test:

```js
test('check logs', async ({ popupPage }) => {
  popupPage.on('console', msg => console.log('POPUP:', msg.text()));
  // ... test actions
});
```

## Resources

- [Playwright Docs](https://playwright.dev/)
- [Chrome Extension Testing Guide](https://developer.chrome.com/docs/extensions/mv3/testing/)
- [Manifest v3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)
