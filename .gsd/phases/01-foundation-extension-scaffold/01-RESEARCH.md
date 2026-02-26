# Phase 1: Foundation & Extension Scaffold - Research

**Researched:** 2026-02-27  
**Domain:** Chrome Extension Manifest v3 Foundation  
**Confidence:** HIGH

## Summary

Phase 1 establishes the Manifest v3 architectural foundation for a Chrome Extension that operates on Jira Cloud boards. This is a **greenfield scaffold** with zero existing code. The foundation must be correct from day one because MV3 architectural patterns (service worker lifecycle, CSP compliance, permission scope) cannot be retrofitted without rewriting core components.

The standard approach for MV3 extensions follows a strict component separation model:
- **manifest.json** declares all capabilities, permissions, and component registration
- **Service worker** (background.js) acts as stateless event router only
- **Content script** (content.js) provides read-only page context access
- **Popup** (HTML/CSS/JS) handles all user interaction and storage operations
- **chrome.storage.local** serves as single source of truth for persistent data

Key architectural decisions already made (from existing research):
- Zero dependencies, vanilla ES2022+ JavaScript (no build step)
- `activeTab` + `storage` permissions only (minimal scope)
- Service worker as message router, not state container
- Content script injection at `document_idle` for SPA stability

**Primary recommendation:** Scaffold all five components (manifest, background, content, popup HTML/JS/CSS) before implementing any features. Incorrect foundation patterns create cascading bugs. Validate extension loads without errors before proceeding to Phase 2.

## Standard Stack

### Core Components

| Component | Technology | Purpose | Why Standard |
|-----------|-----------|---------|--------------|
| **manifest.json** | JSON (MV3 schema) | Extension configuration, permissions, component registration | Required by Chrome; defines entire extension surface area |
| **background.js** | ES2022+ module | Service worker for event handling and message routing | MV3 requirement; replaces MV2 persistent background pages |
| **content.js** | ES2022+ script | Injected into Jira pages for page context access | Required for reading `window.location` and DOM state |
| **popup.html** | HTML5 | Extension popup UI structure | Standard UI entry point for browser action extensions |
| **popup.js** | ES2022+ module | Popup logic, storage operations, UI control | Handles all user interaction and business logic |
| **popup.css** | CSS3 + Custom Properties | Popup styling | Zero-dependency styling with theming support |
| **chrome.storage.local** | Chrome Storage API | Persistent data storage (5MB quota) | Purpose-built for extensions; survives browser restarts |

### Supporting Assets

| Asset | Format | Purpose | Requirements |
|-------|--------|---------|--------------|
| **icons/icon-16.png** | PNG, 16×16px | Toolbar icon | Chrome requires 16px for toolbar display |
| **icons/icon-48.png** | PNG, 48×48px | Extension management page | Used in `chrome://extensions/` |
| **icons/icon-128.png** | PNG, 128×128px | Chrome Web Store | Required for store listing and install dialogs |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|-----------|-----------|----------|
| **Vanilla JS** | TypeScript + bundler | TS adds compile step; no runtime type safety. Only justified for teams 5+ or complex state. Popup has ~15 DOM elements. |
| **chrome.storage.local** | `chrome.storage.sync` | Sync has 100KB quota (too small for Jira query params). Also syncs to Google servers (privacy concern). |
| **No build step** | Webpack/Vite | Bundling justifies itself at 20+ modules or when importing npm packages. Three small JS files don't benefit from tree-shaking. |
| **activeTab** | `tabs` permission | `tabs` exposes all tab metadata; fails Chrome Web Store review for scope creep. `activeTab` grants access only on user action. |
| **Minimal manifest** | Feature-rich v1 | Phase 1 proves architecture loads correctly. Feature additions in later phases won't break foundation. |

**Installation:**
```bash
# No installation — load from source
# Open chrome://extensions/
# Enable "Developer mode" (top-right toggle)
# Click "Load unpacked" → Select project directory
```

## Architecture Patterns

### Recommended Project Structure

```
jira-filter-manager/
├── manifest.json              # MV3 configuration (permissions, components)
├── background.js              # Service worker (message router only)
├── content.js                 # Extracts board context from Jira page
├── popup.html                 # UI structure
├── popup.js                   # UI logic, storage operations
├── popup.css                  # Styling
├── icons/                     # Extension icons
│   ├── icon-16.png           # Toolbar (16×16)
│   ├── icon-48.png           # Management page (48×48)
│   └── icon-128.png          # Store listing (128×128)
└── .github/
    └── docs/
        ├── PRD.md            # Product requirements
        ├── TRD.md            # Technical requirements
        └── ARCHITECTURE.md   # System design
```

**Structure rationale:**
- Flat root structure (no `src/` folder) — MV3 extensions are small; nested structure justified only for 20+ files
- Separate popup JS/CSS/HTML — Clear separation of concerns; enables independent testing
- Icons in dedicated folder — Chrome extension convention; manifest references by relative path
- No build artifacts — Ships raw ES2022+; Chrome 88+ supports all features natively

### Pattern 1: Minimal Manifest v3 Configuration

**What:** Scaffold manifest.json with absolute minimum permissions and components to prove architecture works.

**When to use:** Phase 1 only. Start minimal; add permissions/components incrementally as needed.

**Example:**
```json
{
  "manifest_version": 3,
  "name": "Jira-Filter-Manager",
  "version": "1.0.0",
  "description": "Save and restore Jira board filter states with one click.",
  
  "permissions": [
    "storage",      // chrome.storage.local access
    "activeTab"     // Current tab URL access on icon click
  ],
  
  "host_permissions": [
    "https://*.atlassian.net/*"  // Content script injection scope
  ],
  
  "background": {
    "service_worker": "background.js",
    "type": "module"  // Enables ES modules (import/export)
  },
  
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon-16.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    }
  },
  
  "content_scripts": [
    {
      "matches": ["https://*.atlassian.net/*"],
      "js": ["content.js"],
      "run_at": "document_idle"  // Wait for Jira SPA to finish loading
    }
  ]
}
```

**Critical properties:**
- `"manifest_version": 3` — Required; MV2 deprecated since Jan 2023
- `"permissions": ["activeTab"]` — NOT `"tabs"` (too broad, fails store review)
- `"run_at": "document_idle"` — Ensures React/Angular/Vue finish initialization before content script runs
- `"type": "module"` — Enables ES6 imports in service worker; use if code grows beyond single file

### Pattern 2: Service Worker as Stateless Message Router

**What:** Service worker (background.js) routes messages between components but stores NO state in module-scoped variables.

**When to use:** Always in MV3. Service workers terminate after 30 seconds of inactivity; in-memory state is lost.

**Example:**
```javascript
// background.js (Phase 1 scaffold — minimal router)

chrome.runtime.onInstalled.addListener(() => {
  console.log('Jira-Filter-Manager installed');
  // Future: Initialize default storage schema here
});

// Message routing (if needed for Phase 1+ features)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message.type);
  
  // Route messages between components if needed
  // For Phase 1, this is likely empty
  
  return false; // Synchronous response
});

// ❌ NEVER STORE STATE HERE
// let cachedFilters = {}; // WRONG — lost when worker terminates
```

**Phase 1 scope:** Service worker can be nearly empty. Its presence proves the architecture loads. Message routing logic added in Phase 2+.

### Pattern 3: Content Script as Read-Only Observer

**What:** Content script reads `window.location.href` from the Jira page but performs NO DOM manipulation or storage operations.

**When to use:** When extension needs page context (URL, DOM state) but shouldn't modify host page.

**Example:**
```javascript
// content.js (Phase 1 scaffold — board detection only)

/**
 * Extracts board context from current page URL.
 * Returns null if not on a Jira board page.
 */
function extractBoardContext(href) {
  try {
    const url = new URL(href);
    const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
    
    if (!boardMatch) return null;
    
    return {
      boardId: boardMatch[1],
      baseUrl: `${url.origin}${url.pathname}`,
      queryParams: url.search.slice(1), // Strip leading '?'
      workspace: url.hostname.split('.')[0],
    };
  } catch (error) {
    console.error('Failed to parse URL:', error);
    return null;
  }
}

// Message handler for popup queries
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== 'GET_BOARD_CONTEXT') return;
  
  const context = extractBoardContext(window.location.href);
  sendResponse({ type: 'BOARD_CONTEXT', payload: context });
  
  return true; // CRITICAL: Keeps message channel open for async sendResponse
});
```

**Phase 1 scope:** Implement board detection logic. Popup will call this to determine empty state (board vs non-board).

### Pattern 4: Popup Shell with Empty States

**What:** Popup HTML/JS/CSS scaffold that detects board context and shows appropriate empty state.

**When to use:** Phase 1. Proves UI shell works before adding save/apply logic in Phase 2.

**HTML structure:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Jira Filter Manager</title>
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div id="app">
    <!-- Loading state (shown initially) -->
    <div id="loading-state" class="state">
      <p>Detecting board...</p>
    </div>
    
    <!-- Non-board state (not on Jira board) -->
    <div id="non-board-state" class="state hidden">
      <p>Navigate to a Jira board to save filters</p>
    </div>
    
    <!-- Empty state (on board, no filters saved) -->
    <div id="empty-state" class="state hidden">
      <p>No filters saved for this board</p>
      <button id="save-button" disabled>Save Current Filter</button>
    </div>
    
    <!-- Feature state (filters exist) — Phase 2+ -->
    <div id="filter-list" class="state hidden">
      <!-- Filters rendered here in Phase 2 -->
    </div>
  </div>
  
  <script src="popup.js"></script>
</body>
</html>
```

**JavaScript initialization:**
```javascript
// popup.js (Phase 1 scaffold)

async function initPopup() {
  const loadingState = document.getElementById('loading-state');
  const nonBoardState = document.getElementById('non-board-state');
  const emptyState = document.getElementById('empty-state');
  
  try {
    // Query active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Request board context from content script
    const response = await chrome.tabs.sendMessage(tab.id, { 
      type: 'GET_BOARD_CONTEXT' 
    });
    
    loadingState.classList.add('hidden');
    
    if (!response?.payload) {
      // Not on a Jira board
      nonBoardState.classList.remove('hidden');
      return;
    }
    
    // On a board — show empty state (Phase 1)
    // Phase 2 will add: check storage for filters, show list if exists
    emptyState.classList.remove('hidden');
    
  } catch (error) {
    // Content script not injected or page doesn't match
    loadingState.classList.add('hidden');
    nonBoardState.classList.remove('hidden');
  }
}

// Initialize on popup open
document.addEventListener('DOMContentLoaded', initPopup);
```

**CSS styling (minimal):**
```css
/* popup.css (Phase 1 scaffold) */

:root {
  --bg-primary: #ffffff;
  --text-primary: #172b4d;
  --text-secondary: #5e6c84;
  --border-color: #dfe1e6;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 320px;
  min-height: 200px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-primary);
  background-color: var(--bg-primary);
}

#app {
  padding: 16px;
}

.state {
  display: block;
}

.state.hidden {
  display: none;
}

#non-board-state,
#empty-state {
  text-align: center;
  padding: 32px 16px;
  color: var(--text-secondary);
}

button {
  margin-top: 16px;
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 14px;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button:not(:disabled):hover {
  background: #f4f5f7;
}
```

**Phase 1 scope:** Popup opens, detects board, shows correct empty state. Save/apply logic deferred to Phase 2.

### Anti-Patterns to Avoid

#### ❌ Broad Permissions in Manifest
```json
// WRONG — will fail Chrome Web Store review
{
  "permissions": ["tabs", "storage", "<all_urls>"]
}
```
**Why it's bad:** `tabs` permission exposes metadata for ALL tabs. `<all_urls>` is never needed for domain-specific extensions.

**What to do instead:** Use `activeTab` (grants access only on user action) and specific `host_permissions`.

#### ❌ Inline Scripts/Styles (CSP Violation)
```html
<!-- WRONG — violates Content Security Policy -->
<button onclick="handleClick()">Click</button>
<style>body { background: blue; }</style>
```
**Why it's bad:** MV3 enforces strict CSP: `script-src 'self'; object-src 'self'`. Inline code fails to load.

**What to do instead:** External CSS files + `addEventListener()` in JavaScript.

#### ❌ Service Worker State Storage
```javascript
// WRONG — state lost when service worker terminates (every 30s idle)
let cachedData = {};

chrome.runtime.onMessage.addListener((msg) => {
  cachedData[msg.key] = msg.value; // Lost after 30s
});
```
**Why it's bad:** MV3 service workers are ephemeral. Module-scoped variables don't persist.

**What to do instead:** Use `chrome.storage.local` for ALL persistent state.

## Don't Hand-Roll

Problems that look simple but have Chrome Extension API solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| **Generate UUIDs** | Custom ID generator with Date.now() + Math.random() | `crypto.randomUUID()` | Native browser API; cryptographically secure; zero dependencies |
| **Store data** | LocalStorage wrapper | `chrome.storage.local` API | LocalStorage is synchronous (blocks UI), 5-10MB quota, not accessible from service worker. Chrome Storage is async, 5MB quota, service worker-safe. |
| **Tab URL reading** | Content script sends URL on every navigation | `chrome.tabs.query()` with `activeTab` permission | Cleaner API; request-only access; no persistent content script state |
| **Message passing** | Custom postMessage wrapper | `chrome.runtime.sendMessage()` / `chrome.tabs.sendMessage()` | Built-in extension messaging; type-safe with JSDoc; handles background/popup/content script routing |
| **JSON validation** | Custom schema validator | Native JSON.parse with try/catch | For simple schemas, validation logic adds complexity. Parse errors are caught by try/catch. |

**Key insight:** Chrome Extension APIs are purpose-built for extension architecture. Web APIs (localStorage, postMessage) have limitations in extension contexts. Always check if `chrome.*` API exists before using Web API alternative.

## Common Pitfalls

### Pitfall 1: Service Worker State Loss (The MV3 Killer)

**What goes wrong:**  
Service workers terminate after 30 seconds of inactivity. State stored in module-scoped variables (globals) is lost. Developers migrating from MV2 background pages expect persistent in-memory state.

```javascript
// ❌ WRONG: State lost when service worker terminates
let cachedFilters = [];

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'GET_FILTERS') {
    return cachedFilters; // Empty after service worker restarts
  }
});
```

**Why it happens:**  
MV2 had persistent background pages that ran continuously. MV3 service workers are event-driven and terminate when idle. Developers mentally model them the same way.

**How to avoid:**
- **Never** store state in service worker module-scoped variables
- Use `chrome.storage.local` for all persistent state
- Treat service workers as stateless message routers
- Load from storage on every request

```javascript
// ✅ CORRECT: Load from storage each time
chrome.runtime.onMessage.addListener(async (msg, sender, sendResponse) => {
  if (msg.type === 'GET_FILTERS') {
    const data = await chrome.storage.local.get('filters');
    sendResponse(data.filters);
  }
  return true;
});
```

**Warning signs:**
- "Extension works for 30 seconds then fails"
- "Data disappears randomly"
- Variables declared at module scope in background.js
- Initial load works, subsequent requests fail

**Phase 1 action:** Document this in architecture comments. No state storage in background.js scaffold.

---

### Pitfall 2: Missing `return true` in Message Listeners (Silent Failure)

**What goes wrong:**  
Async message handlers that forget `return true` call `sendResponse()` on a closed channel. The call silently fails with no error in console.

```javascript
// ❌ WRONG: sendResponse called on closed channel
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  fetchData().then((data) => {
    sendResponse({ data }); // Fails silently
  });
  // Missing: return true;
});
```

**Why it happens:**  
Chrome's message passing API is callback-based, not promise-based. The `return true` keeps the message channel open for async responses. This is non-obvious API design.

**How to avoid:**
- **Always** return true from async message listeners
- Document this pattern in code comments
- Create helper wrapper that handles this automatically

```javascript
// ✅ CORRECT: return true keeps channel open
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  fetchData().then((data) => {
    sendResponse({ data });
  });
  return true; // CRITICAL
});
```

**Warning signs:**
- Message passing works for synchronous cases but fails for async operations
- No errors in console but responses never arrive
- `sendMessage` promise never resolves

**Phase 1 action:** Add code comment in background.js and content.js message listeners explaining this pattern.

---

### Pitfall 3: Content Script Injection Timing (Race Conditions on SPAs)

**What goes wrong:**  
Content scripts injected at `document_start` or `document_end` run before React/Vue/Angular finish initialization. Reading `window.location` may capture transitional state during client-side routing.

**Why it happens:**  
SPAs use client-side routing that modifies URL after page load. `document_end` fires when HTML loads, not when JavaScript frameworks complete initialization.

**How to avoid:**
- Use `"run_at": "document_idle"` in manifest
- For critical data, add a small delay or poll until URL stabilizes
- Listen to `popstate` events for SPA navigation detection

```json
// ✅ CORRECT: document_idle waits for framework initialization
{
  "content_scripts": [{
    "matches": ["https://*.atlassian.net/*"],
    "js": ["content.js"],
    "run_at": "document_idle"  // ✅ React/Angular fully loaded
  }]
}
```

**Warning signs:**
- Board ID extraction works "most of the time"
- Fresh page loads work, but in-app navigation fails
- URL captured shows loading screen or intermediate route

**Phase 1 action:** Use `"document_idle"` in manifest. Test board detection by clicking between boards within Jira (not just fresh page loads).

---

### Pitfall 4: Permission Scope Creep (activeTab vs tabs)

**What goes wrong:**  
Requesting `tabs` permission when `activeTab` is sufficient. Chrome Web Store reviewers reject extensions with excessive permissions. Users see scary permission warnings.

```json
// ❌ TOO BROAD: tabs permission exposes metadata for ALL tabs
{
  "permissions": ["tabs", "storage"]
}
```

**Why it happens:**  
`chrome.tabs` API documentation lists `tabs` permission prominently. Developers don't realize `activeTab` grants sufficient access for popup-triggered actions.

**How to avoid:**
- Start with **minimum** permissions
- Use `activeTab` instead of `tabs` (grants access only on user action)
- Scope `host_permissions` to specific domains, not `<all_urls>`
- Test with minimal permissions before adding more

```json
// ✅ CORRECT: Minimal scope
{
  "permissions": ["storage", "activeTab"],
  "host_permissions": ["https://*.atlassian.net/*"]
}
```

**Warning signs:**
- Chrome Web Store rejection citing "excessive permissions"
- Users report scary install warnings
- Extension requests access to "read and change data on all websites"

**Phase 1 action:** Manifest uses `activeTab` and specific host permissions only. Document permission rationale in comments.

---

### Pitfall 5: CSP Violations (Inline Scripts/Styles)

**What goes wrong:**  
Inline scripts (`<script>alert('hi')</script>`) and event handlers (`onclick="..."`) violate Content Security Policy. Extension fails to load with CSP errors in console.

```html
<!-- ❌ WRONG: Violates CSP -->
<button onclick="handleClick()">Click</button>
<style>body { background: blue; }</style>
<script>console.log('inline');</script>
```

**Why it happens:**  
MV3 enforces strict CSP to prevent XSS attacks. Developers accustomed to web development use inline patterns that work in web apps but fail in extensions.

**How to avoid:**
- **No inline scripts** — all JS in external files
- **No inline styles** — all CSS in external files
- **No event handler attributes** — use `addEventListener()` in JS
- Use external CSS/JS files with `<link>`/`<script src="">`

```html
<!-- ✅ CORRECT: CSP compliant -->
<link rel="stylesheet" href="popup.css">
<button id="my-button">Click</button>
<script src="popup.js"></script>
```

```javascript
// popup.js
document.getElementById('my-button').addEventListener('click', handleClick);
```

**Warning signs:**
- Console errors: "Refused to execute inline script"
- Console errors: "Refused to apply inline style"
- Extension loads but buttons don't work

**Phase 1 action:** All popup HTML uses external CSS/JS. No inline code anywhere.

---

### Pitfall 6: URL Parsing Brittleness (Jira Structure Variations)

**What goes wrong:**  
Hard-coded regex patterns break when Atlassian changes URL structure. Classic vs next-gen boards have different path patterns. Extension works on developer's Jira but fails for users.

```javascript
// ❌ BRITTLE: Assumes exact path structure, fails with query params
function extractBoardId(url) {
  const match = url.match(/\/boards\/(\d+)$/);
  return match[1]; // Throws if no match or query params present
}
```

**Why it happens:**  
Developers test against their own Jira instance. Different Jira products (Software vs Service Desk) and company-specific setups have URL variations.

**How to avoid:**
- Use URL API for parsing, not string operations
- Use permissive regex (capture what you need, ignore rest)
- Return null gracefully for unrecognized patterns
- Test against multiple Jira board types
- Store raw query strings verbatim (don't parse individual params)

```javascript
// ✅ CORRECT: Uses URL API, handles variations
function extractBoardContext(href) {
  try {
    const url = new URL(href);
    const boardMatch = url.pathname.match(/\/boards\/(\d+)/); // No end anchor
    
    if (!boardMatch) return null; // Not a board — graceful
    
    return {
      boardId: boardMatch[1],
      baseUrl: `${url.origin}${url.pathname}`,
      queryParams: url.search.slice(1), // Raw string, no parsing
      workspace: url.hostname.split('.')[0],
    };
  } catch (error) {
    return null; // Invalid URL — graceful
  }
}
```

**Warning signs:**
- Works on your Jira, fails for other users
- Works for Software boards, fails for Service Desk
- User reports "board not detected" on valid board URLs

**Phase 1 action:** Use URL API and permissive regex. Test on multiple Jira board types (classic, next-gen) before marking Phase 1 complete.

## Extension Loading Verification

### How to Confirm Extension Works

**Step 1: Load Extension**
```
1. Open Chrome: chrome://extensions/
2. Enable "Developer mode" toggle (top-right)
3. Click "Load unpacked"
4. Select project directory (containing manifest.json)
```

**Step 2: Check for Load Errors**
- Extension card appears with name "Jira-Filter-Manager"
- No red error messages under extension card
- Extension icon appears in Chrome toolbar

**Step 3: Inspect Service Worker**
```
1. On extension card, click "service worker" link
2. DevTools opens → Console should be empty (no errors)
3. Type: chrome.runtime.getManifest()
4. Verify manifest object returned
```

**Step 4: Test Popup Opens**
```
1. Click extension icon in toolbar
2. Popup opens (320px × ~200px)
3. Shows "Detecting board..." briefly
4. If not on Jira: shows "Navigate to a Jira board"
5. If on Jira board: shows "No filters saved for this board"
```

**Step 5: Test Content Script Injection**
```
1. Navigate to any Jira board (https://[workspace].atlassian.net/jira/software/.../boards/[id])
2. Open Chrome DevTools → Console
3. Type: window.location.href (verify URL matches board pattern)
4. Open popup → should show empty state (not non-board state)
```

**Step 6: Check Storage Access**
```
1. With popup open, right-click popup → Inspect
2. Popup DevTools opens → Console tab
3. Type: await chrome.storage.local.get(null)
4. Should return {} (empty object) — no errors
```

**Success criteria:**
- [ ] Extension loads without errors
- [ ] Service worker registers successfully
- [ ] Popup opens on icon click
- [ ] Content script detects board vs non-board correctly
- [ ] Storage operations work (no permission errors)
- [ ] All assets load (icons, CSS, JS)

### Common Manifest Validation Errors

| Error | Cause | Fix |
|-------|-------|-----|
| `"manifest_version" is required` | Missing or wrong version | Set `"manifest_version": 3` |
| `Permissions contain an unknown permission` | Typo in permission name | Check spelling: `"activeTab"` not `"activetab"` |
| `Invalid value for 'background.service_worker'` | File path wrong or file missing | Verify `background.js` exists at root |
| `Could not load icon` | Icon file missing or wrong path | Verify `icons/icon-16.png` exists |
| `Invalid value for 'content_scripts[0].matches'` | Invalid match pattern | Use `"https://*.atlassian.net/*"` format |
| `Invalid content security policy` | CSP string provided (MV2 format) | MV3 auto-generates CSP; remove CSP key from manifest |
| `'activeTab' requires a user gesture` | Trying to use activeTab outside popup/action | activeTab only works when triggered by user clicking icon |

**Debugging tips:**
- Extension card shows errors immediately after "Load unpacked"
- Click "Errors" button on extension card to see detailed error log
- Chrome won't load extension until all manifest errors are fixed
- After fixing errors, click refresh icon (↻) on extension card

## Icon Requirements

### Sizes and Formats

| Size | File | Usage | Required |
|------|------|-------|----------|
| 16×16px | `icons/icon-16.png` | Chrome toolbar | Yes |
| 48×48px | `icons/icon-48.png` | Extension management page (`chrome://extensions/`) | Yes |
| 128×128px | `icons/icon-128.png` | Chrome Web Store, install dialog | Yes (for store) |

**Format specifications:**
- **PNG format** (not JPEG, SVG not supported)
- **Transparent background** recommended (blends with toolbar theme)
- **24-bit PNG with alpha channel** (not 8-bit indexed)
- **Square aspect ratio** (icon will be scaled if not square)

### Manifest Icon Configuration

```json
{
  "icons": {
    "16": "icons/icon-16.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png"
  },
  "action": {
    "default_icon": {
      "16": "icons/icon-16.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    }
  }
}
```

**Icon design guidelines:**
- Simple, recognizable at 16×16 (smallest size)
- High contrast (visible on light and dark toolbars)
- Avoid text (unreadable at small sizes)
- Consistent with extension purpose (filter/bookmark metaphor)
- Test on both light and dark Chrome themes

**Phase 1 icon strategy:**
- Use placeholder icons (solid color squares) for scaffolding
- Defer final icon design until Phase 3 (Polish)
- Placeholder validates icon loading works correctly

## CSP-Compliant Patterns

### Event Handler Registration

```javascript
// ❌ WRONG: Inline event handler violates CSP
// <button onclick="handleClick()">Click</button>

// ✅ CORRECT: addEventListener in external JS
// popup.html
<button id="save-button">Save Filter</button>

// popup.js
document.getElementById('save-button').addEventListener('click', () => {
  console.log('Save clicked');
});
```

### Dynamic Styling

```javascript
// ❌ WRONG: Inline style attribute
element.setAttribute('style', 'color: red');

// ✅ CORRECT: Use classList or style property
element.classList.add('error');
element.style.color = 'red'; // CSP allows style property (not setAttribute)
```

### Script Loading

```html
<!-- ❌ WRONG: Inline script -->
<script>
  console.log('Inline script');
</script>

<!-- ✅ CORRECT: External script -->
<script src="popup.js"></script>
```

### CSS Loading

```html
<!-- ❌ WRONG: Inline style -->
<style>
  body { background: white; }
</style>

<!-- ✅ CORRECT: External CSS -->
<link rel="stylesheet" href="popup.css">
```

### Dynamic Content Insertion

```javascript
// ❌ RISKY: innerHTML with user content (XSS vulnerability)
element.innerHTML = userInput;

// ✅ SAFE: textContent always escapes HTML
element.textContent = userInput;

// ✅ SAFE: Create elements programmatically
const span = document.createElement('span');
span.textContent = userInput;
element.appendChild(span);
```

**Key principle:** All code must be in external files (no inline). All user input must use `textContent` or `createElement` (never `innerHTML`).

## First-Time Extension Development Workflow

### Initial Load

```bash
# 1. Create project structure
mkdir jira-filter-manager
cd jira-filter-manager

# 2. Create files (manifest, background, content, popup)
# (See patterns above for file contents)

# 3. Load in Chrome
# - Open chrome://extensions/
# - Enable "Developer mode"
# - Click "Load unpacked"
# - Select project directory
```

### Development Cycle

```
1. Make code changes in editor
2. Save files
3. Go to chrome://extensions/
4. Click refresh icon (↻) on extension card
5. Test changes (reopen popup, navigate to Jira board)
6. Check for errors (Console, extension card "Errors" button)
7. Repeat
```

**Hot reload tips:**
- Content scripts: Refresh the Jira page (F5) after extension reload
- Service worker: Auto-reloads on extension refresh
- Popup: Close and reopen popup after extension refresh
- Icons: May need full browser restart to see changes

### Debugging Tools

| Component | How to Debug |
|-----------|--------------|
| **Service worker** | Extension card → "service worker" link → DevTools Console |
| **Popup** | Right-click popup → "Inspect" → DevTools opens for popup.html |
| **Content script** | Open Jira page → F12 (DevTools) → Console tab → check for errors |
| **Storage** | DevTools → Application tab → Storage → Extension Storage → chrome.storage.local |
| **Manifest errors** | Extension card shows inline errors; click "Errors" button for details |

### Testing Checklist (Phase 1)

```
✓ Extension loads without manifest errors
✓ Service worker registered (no console errors)
✓ Popup opens on icon click (no CSP violations)
✓ Content script injected on Jira pages (check DevTools → Sources)
✓ Board detection works (popup shows correct empty state)
✓ Non-board pages detected correctly (popup shows "not on board" state)
✓ Icons display in toolbar and extension management page
✓ chrome.storage.local accessible (no permission errors)
✓ All assets load (no 404 errors in Network tab)
✓ Extension works after browser restart (persistence test)
```

## State of the Art

### MV3 Migration Timeline

| Date | Event | Impact |
|------|-------|--------|
| **Jan 2021** | Chrome 88 ships MV3 support | MV3 available alongside MV2 |
| **Jan 2022** | Chrome Web Store stops accepting new MV2 extensions | All new extensions must use MV3 |
| **Jun 2023** | MV2 extensions stop running in Chrome stable | MV2 fully deprecated |
| **Current** | MV3 is the only supported version | No MV2 backwards compatibility needed |

### Chrome Version Requirements

| Feature | First Available | Notes |
|---------|----------------|-------|
| **Manifest v3 support** | Chrome 88 (Jan 2021) | Baseline required version |
| **Service workers** | Chrome 88 | Replaces persistent background pages |
| **chrome.storage.local promises** | Chrome 88+ | Callback API available in all versions |
| **crypto.randomUUID()** | Chrome 92 (Jul 2021) | Can polyfill for Chrome 88-91 if needed |
| **Type: "module" in service workers** | Chrome 91 | Enables ES6 imports; not required for single-file workers |

**Target browser:** Chrome 88+ (Jan 2021) covers 99%+ of Chrome users as of 2026.

### Deprecated/Outdated Patterns

- **`chrome.extension.sendMessage()`** → Use `chrome.runtime.sendMessage()` (MV3)
- **Persistent background pages** → Use ephemeral service workers (MV3)
- **`browser_action`/`page_action`** → Merged into `action` key (MV3)
- **`chrome.storage.sync` for large data** → Use `chrome.storage.local` (sync has 100KB limit)
- **`<all_urls>` permission** → Use specific `host_permissions` (MV3 best practice)

## Open Questions

### 1. Content Script Injection on Dynamic Jira Navigation

**What we know:** Content script injects on initial Jira page load with `document_idle`.

**What's unclear:** When user navigates between boards within Jira (SPA routing), does content script need to re-initialize or listen to URL changes?

**Recommendation:** Phase 1 tests confirm popup can query content script on demand. No need for content script to listen to navigation events. Popup always sends fresh `GET_BOARD_CONTEXT` message on open.

### 2. Storage Quota Monitoring

**What we know:** `chrome.storage.local` has 5MB quota. Extension stores text data (filter names, URLs).

**What's unclear:** Should Phase 1 include quota monitoring, or defer to Phase 3 (Polish)?

**Recommendation:** Defer to Phase 3. Math shows 5MB supports 10,000+ filters (average filter = ~500 bytes). Quota monitoring adds complexity with minimal Phase 1 value.

### 3. Icon Assets for Phase 1

**What we know:** Extension requires 16px, 48px, 128px icons to load.

**What's unclear:** Should Phase 1 create final icons or use placeholders?

**Recommendation:** Use solid-color placeholder PNG files for Phase 1. Defer icon design to Phase 3. Validates icon loading works; avoids design rabbit hole during scaffolding.

## Sources

### Primary (HIGH confidence)

**Chrome Extension Documentation (Official):**
- [Manifest V3 Overview](https://developer.chrome.com/docs/extensions/mv3/intro/) — Architecture, migration guide
- [chrome.storage API](https://developer.chrome.com/docs/extensions/reference/storage/) — Storage API reference
- [Content Scripts](https://developer.chrome.com/docs/extensions/mv3/content_scripts/) — Injection timing, execution context
- [Service Workers](https://developer.chrome.com/docs/extensions/mv3/service_workers/) — Lifecycle, event handling

**Existing Project Research:**
- `.gsd/research/ARCHITECTURE.md` — Component responsibilities, message passing patterns
- `.gsd/research/STACK.md` — Technology decisions, alternatives considered
- `.gsd/research/PITFALLS.md` — MV3 gotchas, known failure modes
- `.github/docs/PRD.md` — Product requirements, feature scope
- `.github/docs/TRD.md` — Manifest configuration, storage schema, URL parsing

### Secondary (MEDIUM confidence)

**Community Resources:**
- [Chrome Web Store Developer Policies](https://developer.chrome.com/docs/webstore/program-policies/) — Permission scope guidelines
- Chrome Extension samples repository (GitHub: GoogleChrome/chrome-extensions-samples) — Reference implementations

### Tertiary (LOW confidence)

None for this phase. All findings verified against official Chrome documentation.

## Metadata

**Confidence breakdown:**

- **Standard stack:** HIGH — Chrome Extension architecture is well-documented and stable
- **Architecture patterns:** HIGH — Verified against official docs and existing project research
- **Pitfalls:** HIGH — Sourced from official MV3 migration guides and community patterns
- **Extension loading:** HIGH — Standard Chrome developer workflow, unchanged since 2010

**Research date:** 2026-02-27  
**Valid until:** 2026-09-27 (6 months)

**Stability:** Chrome Extension MV3 API is stable. Service worker patterns unlikely to change. Content script injection timing and CSP rules are foundational and won't break.

**Risk areas:** Jira URL structure could change (Atlassian-controlled). URL parsing must be permissive to handle variations. No API dependencies on Jira means changes are unlikely to break extension.
