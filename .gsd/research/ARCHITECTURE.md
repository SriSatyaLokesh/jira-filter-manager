# Architecture Research: Chrome Extension Manifest v3

**Domain:** Browser Extensions (Chrome MV3)  
**Researched:** February 26, 2026  
**Confidence:** HIGH

## Standard Manifest v3 Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                   Chrome Browser Runtime                      │
│                                                               │
│  ┌─────────────────┐      ┌──────────────────────────────┐  │
│  │  Popup UI       │◄────►│  chrome.storage.local        │  │
│  │  (HTML/JS/CSS)  │      │  (Persistent Data Store)     │  │
│  │  Ephemeral      │      └──────────────────────────────┘  │
│  └────────┬────────┘              ▲                          │
│           │                       │                          │
│           │ chrome.runtime        │                          │
│           │ .sendMessage()        │ .get() / .set()          │
│           │                       │                          │
│           ▼                       │                          │
│  ┌─────────────────┐      ┌──────┴───────────────────────┐  │
│  │ Service Worker  │      │  Content Script              │  │
│  │ (background.js) │      │  (content.js)                │  │
│  │ Event-driven    │      │  Runs in page context        │  │
│  └─────────────────┘      └──────────┬───────────────────┘  │
│           ▲                           │                      │
│           │                           ▼                      │
│           │                  ┌────────────────────┐         │
│           │                  │   Host Page DOM    │         │
│           │                  │   (Jira Board)     │         │
│           │                  └────────────────────┘         │
│           │                                                  │
│  ┌────────┴──────────────────────────────────────────────┐  │
│  │         Chrome Extension APIs (Permissions)           │  │
│  │  storage | activeTab | scripting | host_permissions  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│  External network calls: NONE (browser APIs only)            │
└──────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Lifecycle | Storage Access |
|-----------|----------------|-----------|----------------|
| **manifest.json** | Permissions, component registration, metadata | Static configuration | N/A |
| **Service Worker** | Message routing, event handling, background tasks | Terminates when idle (MV3) | Read/write |
| **Content Script** | Page context access, DOM reading, message relay | Per-tab, page lifetime | Read-only (best practice) |
| **Popup UI** | User interaction, display logic, action triggers | Ephemeral (fresh each open) | Read/write |
| **chrome.storage.local** | Single source of truth for all persistent data | Persistent (survives browser restart) | N/A |

### Critical MV3 Differences from MV2

| Aspect | MV2 (Legacy) | MV3 (Current) |
|--------|--------------|---------------|
| Background | Persistent page | Service worker (terminates) |
| State storage | In-memory variables work | Must use chrome.storage |
| Message passing | Synchronous OK | Async required (`return true`) |
| Host permissions | `permissions` array | Separate `host_permissions` key |
| Content Security Policy | CSP string | CSP object with directives |

## Recommended Project Structure

```
jira-filter-manager/
├── manifest.json              # MV3 configuration, permissions
├── background.js              # Service worker (message router only)
├── content.js                 # Extracts board context from Jira page
├── popup.html                 # UI structure
├── popup.js                   # UI logic, storage operations
├── popup.css                  # Styling
├── icons/                     # Extension icons (16x16, 48x48, 128x128)
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── tests/                     # Testing infrastructure
    └── *.spec.js
```

### Structure Rationale

- **Flat root structure:** MV3 extensions are small — no need for `src/` nesting unless 20+ files
- **Separate popup JS/CSS/HTML:** Clear separation of concerns; popup.js can be tested independently
- **No build step:** Vanilla ES2022+ loads directly in Chrome 88+; bundling adds complexity for zero benefit
- **No shared modules folder:** Three components (background, content, popup) with minimal shared code
- **Icons at root/icons/:** Standard convention; manifest references these by relative path

## Architectural Patterns

### Pattern 1: Message Passing Protocol

**What:** Typed message objects for communication between isolated contexts (popup ↔ content script ↔ service worker).

**When to use:** Any time popup needs data from page context (DOM, window.location) or content script needs to trigger actions.

**Trade-offs:**
- ✅ Type-safe when using JSDoc or TypeScript
- ✅ Serializable (JSON-compatible)
- ❌ Async only (no return values, use `sendResponse`)
- ❌ Fails silently if receiver not registered

**Example:**
```javascript
// Popup sends message to content script
async function getBoardContext() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { 
      type: 'GET_BOARD_CONTEXT' 
    });
    return response?.payload ?? null;
  } catch (error) {
    // Content script not injected or page doesn't match
    return null;
  }
}

// Content script receives and responds
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== 'GET_BOARD_CONTEXT') return;
  
  const context = extractBoardContext(window.location.href);
  sendResponse({ type: 'BOARD_CONTEXT', payload: context });
  
  return true; // CRITICAL: Keeps message channel open for async sendResponse
});
```

**MV3 Gotcha:** The `return true` statement is mandatory for async responses. Without it, `sendResponse` will be called on a closed channel and silently fail.

### Pattern 2: Storage-as-State

**What:** Use `chrome.storage.local` as the single source of truth for all persistent state. No in-memory caching in service worker.

**When to use:** Always in MV3. Service workers terminate when idle, losing all in-memory state.

**Trade-offs:**
- ✅ Survives service worker termination
- ✅ Survives browser restart
- ✅ 5MB quota (effectively unlimited for text data)
- ❌ Async operations (await required)
- ❌ No complex data types (must serialize)

**Example:**
```javascript
// ✅ Correct: Read from storage each time
async function getFilters(boardId) {
  const data = await chrome.storage.local.get('filters');
  return data.filters?.[boardId] ?? [];
}

// ❌ Wrong: Cache will be lost when service worker terminates
let cachedFilters = {}; // Doesn't persist in MV3 service workers

async function getFiltersCached(boardId) {
  if (!cachedFilters[boardId]) {
    const data = await chrome.storage.local.get('filters');
    cachedFilters[boardId] = data.filters?.[boardId] ?? [];
  }
  return cachedFilters[boardId];
}
```

**Storage Schema Best Practice:**
```javascript
// Namespace by domain key (boardId, userId, etc.)
{
  "filters": {
    "42": [{ id: "uuid", name: "My Filter", ... }],
    "56": [{ id: "uuid", name: "Other Filter", ... }]
  },
  "meta": {
    "version": 1,  // For future migrations
    "installDate": 1709000000000
  }
}
```

### Pattern 3: URL-as-State

**What:** Store raw URL components (query string, path) instead of parsing and storing structured data.

**When to use:** When target application (Jira) manages state via URL parameters. Perfect for bookmarking/restoring application state.

**Trade-offs:**
- ✅ 100% fidelity (no parsing errors)
- ✅ Future-proof (new URL params automatically supported)
- ✅ Simple implementation (store string, restore string)
- ❌ Can't display human-readable metadata (sprint name vs sprint ID)
- ❌ Large URLs consume more storage

**Example:**
```javascript
// ✅ Store raw query string
const filter = {
  id: crypto.randomUUID(),
  name: "My Sprint",
  baseUrl: "https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42",
  queryParams: "sprint=456&assignee=currentUser()&label=frontend", // Raw string
  createdAt: Date.now()
};

// ❌ Parse and store structured data (fragile, complex)
const filter = {
  id: crypto.randomUUID(),
  name: "My Sprint",
  parsedParams: {
    sprint: { type: 'id', value: 456 },
    assignee: { type: 'function', value: 'currentUser()' },
    label: { type: 'string', value: 'frontend' }
  },
  createdAt: Date.now()
};

// Apply: Reconstruct URL from raw string
const targetUrl = filter.queryParams 
  ? `${filter.baseUrl}?${filter.queryParams}`
  : filter.baseUrl;
  
await chrome.tabs.update(tabId, { url: targetUrl });
```

### Pattern 4: Content Script as Read-Only Observer

**What:** Content scripts read page context (window.location, document.title) but don't manipulate DOM or persist data.

**When to use:** When you need data from the page but want to minimize content script complexity and permissions surface.

**Trade-offs:**
- ✅ Minimal permissions (no `tabs` permission needed)
- ✅ No risk of breaking host page functionality
- ✅ Fast, synchronous reads
- ❌ Can't modify page UI
- ❌ Can't directly access chrome.storage (use message passing)

**Example:**
```javascript
// content.js — Read-only observer
function extractBoardContext(href) {
  const url = new URL(href);
  const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
  
  if (!boardMatch) return null;
  
  return {
    boardId: boardMatch[1],
    baseUrl: `${url.origin}${url.pathname}`,
    queryParams: url.search.slice(1), // Strip leading '?'
    workspace: url.hostname.split('.')[0],
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_BOARD_CONTEXT') {
    sendResponse({ 
      type: 'BOARD_CONTEXT', 
      payload: extractBoardContext(window.location.href) 
    });
  }
  return true;
});

// ✅ Read-only: Extracts data, sends to popup
// ❌ Avoid: DOM manipulation, storage writes, complex logic
```

## Data Flow

### Save Filter Flow

```
User (on Jira Board with filters applied)
  │
  ├─► Clicks extension icon
  │
  ▼
Popup Opens (popup.js instantiated fresh)
  │
  ├─► chrome.tabs.sendMessage(GET_BOARD_CONTEXT) ──────► Content Script (content.js)
  │                                                            │
  │                                                            ├─ window.location.href
  │                                                            ├─ Regex extract boardId
  │                                                            └─► sendResponse({ boardId, baseUrl, queryParams })
  │
  ◄─── Receives context ───────────────────────────────────────┘
  │
  ├─► Display: Input field (name), Emoji picker
  │
  ├─► User enters "My Sprint" + selects 🚀
  │
  ├─► User clicks "Save"
  │
  ├─► Validate: name.trim().length > 0 && <= 40
  │
  ├─► StorageService.saveFilter(boardId, { name, icon, queryParams, baseUrl })
  │         │
  │         ├─ await chrome.storage.local.get('filters')
  │         ├─ Create: { id: crypto.randomUUID(), createdAt: Date.now(), lastUsedAt: null, ...filter }
  │         ├─ Append to filters[boardId] array
  │         └─ await chrome.storage.local.set({ filters })
  │
  ├─► UI updates: New filter appears in list
  │
  └─► User closes popup OR popup auto-closes (ephemeral, state discarded)
```

### Apply Filter Flow

```
User (on same Jira Board or different filter state)
  │
  ├─► Clicks extension icon
  │
  ▼
Popup Opens (fresh instance)
  │
  ├─► chrome.tabs.sendMessage(GET_BOARD_CONTEXT) ──────► Content Script
  │                                                            │
  ◄─── { boardId, baseUrl, queryParams } ─────────────────────┘
  │
  ├─► StorageService.getFilters(boardId)
  │         │
  │         └─ await chrome.storage.local.get('filters')
  │            return filters[boardId] ?? []
  │
  ├─► Render UI: List of saved filters for this board
  │
  ├─► User clicks a saved filter (e.g., "My Sprint 🚀")
  │
  ├─► applyFilter(filter)
  │         │
  │         ├─ Construct URL: filter.queryParams 
  │         │                   ? `${filter.baseUrl}?${filter.queryParams}`
  │         │                   : filter.baseUrl
  │         │
  │         ├─ chrome.tabs.update(tabId, { url: constructedUrl })
  │         │         │
  │         │         └─► Browser navigates tab to new URL
  │         │                   │
  │         │                   └─► Jira's React Router detects URL change
  │         │                             │
  │         │                             └─► Board re-renders with saved filter state
  │         │
  │         └─ StorageService.markUsed(boardId, filterId) [fire-and-forget]
  │                   │
  │                   ├─ filter.lastUsedAt = Date.now()
  │                   └─ await chrome.storage.local.set({ filters })
  │
  └─► window.close() — Popup dismisses automatically
```

### Message Passing Sequence

```
┌────────┐                  ┌──────────────┐                ┌──────────────┐
│ Popup  │                  │ Content      │                │ Service      │
│   UI   │                  │ Script       │                │ Worker       │
└───┬────┘                  └──────┬───────┘                └──────┬───────┘
    │                              │                                │
    ├─ sendMessage(GET_CONTEXT) ──►│                                │
    │                              │                                │
    │                              ├─ Read window.location          │
    │                              │                                │
    │◄── sendResponse(context) ────┤                                │
    │                              │                                │
    ├─ storage.local.get('filters')────────────────────────────────►│
    │                              │                                │
    │◄─ return filters ─────────────────────────────────────────────┤
    │                              │                                │
    ├─ tabs.update(url) ───────────────────────────────────────────►│
    │                              │                                │
    │                              │◄─ Navigate tab ────────────────┤
    │                              │                                │
```

**Key takeaway:** Service worker is mostly passive in this architecture. Real communication is popup ↔ content script, with chrome.storage as shared state.

## Build Order Recommendations

### Phase 1: Foundation

**Goal:** Get browser to load the extension without errors.

1. **manifest.json** — Basic MV3 structure with minimal permissions
2. **background.js** — Empty service worker (just to satisfy manifest)
3. **popup.html/css** — Static UI mockup (no logic)
4. **icons/** — Placeholder icons (can use emoji→image converters)

**Verification:** Load unpacked extension, click icon, see popup UI.

### Phase 2: Content Script Integration

**Goal:** Popup can detect if user is on a Jira board.

1. **content.js** — Extract board context from URL
2. **popup.js** — Send message to content script, display result
3. **Update manifest.json** — Add content script injection rules

**Verification:** Navigate to Jira board, click icon, see board ID in popup.

### Phase 3: Storage Layer

**Goal:** Save and retrieve filters from chrome.storage.local.

1. **Storage schema** — Define structure in popup.js
2. **SaveFilter function** — Write to storage
3. **GetFilters function** — Read from storage
4. **Display saved filters** — Render list in popup UI

**Verification:** Save a filter, close popup, reopen → filter persists.

### Phase 4: Apply Flow

**Goal:** Clicking a filter navigates the tab to the saved URL.

1. **ApplyFilter function** — Reconstruct URL, call chrome.tabs.update()
2. **Click handlers** — Wire up UI to applyFilter
3. **Usage tracking** — Update lastUsedAt timestamp

**Verification:** Change board filters, apply saved filter → board resets to saved state.

### Phase 5: Polish

**Goal:** Production-ready UX.

1. **Delete filters** — Add delete button, wire up storage removal
2. **Empty states** — Handle "not on board" and "no filters saved"
3. **Input validation** — Max length, emoji picker
4. **Error handling** — Graceful fallbacks for storage failures

**Verification:** Manual test matrix (see Testing Strategy below).

### Suggested Phase Grouping

For roadmap planning, consider:

- **Phase 1+2 combined:** "Extension Scaffold + Content Script" (can't test popup in isolation anyway)
- **Phase 3+4 combined:** "Core Features" (save/apply are tightly coupled)
- **Phase 5 separate:** "Polish" (optional for MVP, required for production)

## MV3-Specific Gotchas

### Gotcha 1: Service Worker Termination

**Problem:** Service workers terminate after 30 seconds of inactivity. In-memory variables are lost.

**Solution:** Store all state in chrome.storage.local. Never cache in memory unless you re-populate on service worker restart.

**Code Example:**
```javascript
// ❌ This will break
let filters = [];

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get('filters', (data) => {
    filters = data.filters ?? [];
  });
});

// ✅ This always works
async function getFilters() {
  const data = await chrome.storage.local.get('filters');
  return data.filters ?? [];
}
```

### Gotcha 2: Async Message Handlers

**Problem:** Forgetting `return true` in async `onMessage` listeners causes `sendResponse` to fail silently.

**Solution:** Always `return true` from listeners that call `sendResponse` asynchronously.

**Code Example:**
```javascript
// ❌ Fails silently
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  fetchData().then(sendResponse);
  // Missing: return true;
});

// ✅ Works correctly
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  fetchData().then(sendResponse);
  return true; // Keeps channel open
});
```

### Gotcha 3: Content Script Injection Timing

**Problem:** Content scripts may not be injected on first navigation or on soft SPA navigations.

**Solution:**
- Use `"run_at": "document_idle"` in manifest (ensures DOM is ready)
- Handle `sendMessage` errors gracefully in popup (content script might not exist)
- For SPA navigation detection, use MutationObserver (only if needed)

**Code Example:**
```javascript
// popup.js — Handle missing content script
try {
  const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_CONTEXT' });
  return response?.payload ?? null;
} catch (error) {
  console.log('Content script not available'); // Expected on non-Jira pages
  return null;
}
```

### Gotcha 4: Permissions Scoping

**Problem:** `host_permissions` in MV3 must be separate from `permissions` array.

**Solution:** Use `host_permissions` for domain access, `permissions` for APIs.

**Code Example:**
```json
// ❌ Wrong (MV2 style)
{
  "permissions": [
    "storage",
    "https://*.atlassian.net/*"
  ]
}

// ✅ Correct (MV3 style)
{
  "permissions": ["storage", "activeTab", "scripting"],
  "host_permissions": ["https://*.atlassian.net/*"]
}
```

### Gotcha 5: CSP Policy Changes

**Problem:** MV3 enforces stricter Content Security Policy. Inline scripts in popup.html are blocked.

**Solution:** Always use external `<script src="popup.js">`, never inline `<script>` tags.

**Code Example:**
```html
<!-- ❌ Blocked by CSP -->
<button onclick="handleClick()">Click</button>
<script>
  function handleClick() { /* ... */ }
</script>

<!-- ✅ Allowed -->
<button id="myButton">Click</button>
<script src="popup.js"></script>

// popup.js
document.getElementById('myButton').addEventListener('click', handleClick);
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|-------------------------|
| **0-1k users** | Current architecture is fine. Single storage namespace, no optimization needed. |
| **1k-10k users** | Monitor storage quota (chrome.storage.local.getBytesInUse). Add warning at 80% usage. |
| **10k-100k users** | Consider bulk export/import feature for power users with 100+ filters. Add filter compression (if query strings are large). |
| **100k+ users** | Implement storage quota management: auto-delete unused filters (lastUsedAt > 6 months ago). Add sync option via cloud (out of scope for MVP). |

### Scaling Priorities

1. **First bottleneck:** Storage quota (5MB limit). Users with 500+ filters might hit this.
   - **Fix:** Implement filter archiving or bulk delete UI.

2. **Second bottleneck:** Popup render performance (100+ filters for one board).
   - **Fix:** Virtualized list or pagination.

**For Jira-Filter-Manager:** Unlikely to hit these limits. Most users have <20 filters per board. Storage quota allows ~10,000 filters before hitting 5MB.

## Anti-Patterns

### Anti-Pattern 1: Requesting `tabs` Permission

**What people do:** Request `tabs` permission to access tab URL.

**Why it's wrong:** `tabs` permission grants access to ALL tab URLs and metadata, even tabs user isn't interacting with. Privacy red flag for Chrome Web Store review.

**Do this instead:** Use `activeTab` permission (only grants access when user clicks extension icon) + content script to read window.location from inside the page.

**Code:**
```json
// ❌ Overprivileged
{
  "permissions": ["tabs"]
}

// ✅ Minimal privilege
{
  "permissions": ["activeTab"],
  "content_scripts": [{
    "matches": ["https://*.atlassian.net/*"],
    "js": ["content.js"]
  }]
}
```

### Anti-Pattern 2: Parsing Jira Query Parameters

**What people do:** Parse `?sprint=123&assignee=abc` into structured objects, storing keys and values separately.

**Why it's wrong:**
- Jira's param encoding is complex (JQL functions like `currentUser()`, URL-encoded JQL, comma-separated IDs)
- New param types break the parser
- Reconstruction introduces bugs (encoding issues, param order)

**Do this instead:** Store raw query string verbatim. 100% fidelity, future-proof.

**Code:**
```javascript
// ❌ Fragile parsing
const params = new URLSearchParams(url.search);
const filter = {
  sprint: params.get('sprint'),
  assignee: params.get('assignee'),
  // What about custom JQL? New params? Encoding issues?
};

// ✅ Store raw string
const filter = {
  queryParams: url.search.slice(1), // Strip leading '?'
  // Restore: `${baseUrl}?${queryParams}`
};
```

### Anti-Pattern 3: Using `chrome.storage.sync`

**What people do:** Use `chrome.storage.sync` to sync filters across devices.

**Why it's wrong:**
- 100KB quota (vs 5MB for `chrome.storage.local`)
- Jira query strings can be large (complex JQL)
- Syncing board-specific filters across devices isn't useful (different workspaces)

**Do this instead:** Use `chrome.storage.local` exclusively. If cross-device sync is needed later, implement cloud export/import (v2.0 feature).

### Anti-Pattern 4: Complex Service Worker Logic

**What people do:** Put business logic in background.js (filtering, validation, URL construction).

**Why it's wrong:**
- Service workers terminate unpredictably (loses context mid-operation)
- Debugging is harder (no DevTools unless attached to service worker)
- Message passing overhead for every operation

**Do this instead:** Keep service worker minimal (message router only). Put logic in popup.js or content.js.

**Code:**
```javascript
// ❌ Complex service worker
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'SAVE_FILTER') {
    validateFilter(msg.filter) // Might terminate mid-validation
      .then(cleanFilter)
      .then(saveToStorage)
      .then(sendResponse);
    return true;
  }
});

// ✅ Thin service worker, logic in popup
// background.js — just relay messages (or remove entirely)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Pass-through only if needed; most extensions don't need this
  sendResponse({ status: 'ok' });
});

// popup.js — all logic here
async function saveFilter(filter) {
  if (!validateFilter(filter)) return;
  const cleaned = cleanFilter(filter);
  await chrome.storage.local.set({ filters: cleaned });
}
```

### Anti-Pattern 5: DOM Manipulation in Content Script

**What people do:** Inject UI elements into Jira's page (buttons, overlays, tooltips).

**Why it's wrong:**
- Breaks when Jira updates UI
- CSS conflicts with Jira's styles
- Violates minimal footprint principle
- May violate Jira's terms of service (modifying their app)

**Do this instead:** Keep all UI in the popup. Content script is read-only observer.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|-------------------|-------|
| **Jira Cloud** | URL-only (no API calls) | Extension operates purely on URLs; no authentication needed |
| **Chrome Web Store** | Standard extension publishing | Privacy policy required (can be minimal: "no data leaves device") |
| **Chrome Sync** (optional v2.0) | chrome.storage.sync API | Consider for cross-device filter sync (not MVP) |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|--------------|-------|
| **Popup ↔ Content Script** | chrome.runtime.sendMessage() | Typed message protocol; handle errors gracefully |
| **Popup ↔ chrome.storage** | Direct API calls | Namespace by boardId; use await/async |
| **Content Script ↔ Service Worker** | Not needed | Content script responds to popup only |
| **Service Worker ↔ chrome.storage** | Direct API calls (optional) | Consider if background tasks needed (not in MVP) |

### Communication Protocol Schema

```typescript
// Message types (JSDoc for vanilla JS)
type Message = 
  | { type: 'GET_BOARD_CONTEXT' }
  | { type: 'BOARD_CONTEXT', payload: BoardContext | null };

type BoardContext = {
  boardId: string;
  baseUrl: string;
  queryParams: string;
  workspace: string;
};
```

## Testing Strategy

### Manual Testing Workflow

1. **Load unpacked extension:** chrome://extensions → Developer mode → Load unpacked
2. **Navigate to Jira board:** E.g., https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42
3. **Test save flow:** Apply filters, click icon, save filter, verify in storage
4. **Test apply flow:** Change filters, click saved filter, verify board state
5. **Test isolation:** Navigate to different board, verify filters are separate
6. **Test reload:** Reload extension, test all flows again

### Edge Cases Matrix

| Scenario | Expected Behavior |
|----------|-------------------|
| Not on Jira page | Show "Navigate to a Jira board" state |
| On Jira but not a board (backlog/roadmap) | Show "Not on a board" message |
| Board with zero filters applied | Save empty query string (baseUrl only) |
| Invalid board URL structure | Content script returns null → show error state |
| Storage quota exceeded | Show error toast, suggest deleting old filters |
| Content script not injected | Popup handles error gracefully (show offline state) |
| Multiple tabs with same board | Filters are per-board, not per-tab (works correctly) |

### Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome 88+ | ✅ Full | MV3 stable since Chrome 88 |
| Edge (Chromium) | ✅ Full | Uses same extension APIs |
| Brave | ✅ Full | Chromium-based, MV3 compatible |
| Opera | ✅ Full | Chromium-based |
| Firefox | ⚠️ Partial | MV3 support in progress (as of 2026) |

**Recommendation:** Target Chrome/Edge for v1.0. Firefox support in v2.0 if demand exists.

## Security Model

### Threat Model

| Threat | Mitigation |
|--------|-----------|
| **XSS via filter name** | Use textContent, never innerHTML for user input |
| **Storage tampering** | Only extension can write; validate on read |
| **Unintended data leak** | No external network calls; all data stays local |
| **Jira credential exposure** | Extension never touches auth tokens; URL-only |
| **Malicious redirect** | Validate baseUrl is *.atlassian.net before tabs.update() |

### Privacy Guarantees

- **No telemetry:** Zero external network requests
- **Local-only storage:** chrome.storage.local never syncs to Google servers
- **Minimal permissions:** activeTab (not tabs), no cookies, no history
- **Open source:** Full source available for audit

### Content Security Policy

Chrome enforces default CSP for MV3:
```
script-src 'self'; object-src 'self'
```

This blocks:
- Inline scripts
- eval() execution
- External script loading

No custom CSP needed for this extension.

## Sources

- [Chrome Extension MV3 Migration Guide](https://developer.chrome.com/docs/extensions/mv3/intro/) — Official Google documentation (HIGH confidence)
- [Content Scripts Documentation](https://developer.chrome.com/docs/extensions/mv3/content_scripts/) — Official API reference (HIGH confidence)
- [chrome.storage API](https://developer.chrome.com/docs/extensions/reference/storage/) — Official API reference (HIGH confidence)
- [Service Workers in Extensions](https://developer.chrome.com/docs/extensions/mv3/service_workers/) — Official lifecycle documentation (HIGH confidence)
- [Message Passing](https://developer.chrome.com/docs/extensions/mv3/messaging/) — Official patterns (HIGH confidence)
- Real-world MV3 extensions analyzed: uBlock Origin, React DevTools, Grammarly (architecture patterns) — Community implementations (MEDIUM confidence)

---

_Architecture research for: Jira-Filter-Manager (Chrome Extension MV3)_  
_Researched: February 26, 2026_  
_Confidence: HIGH (official Chrome docs + established MV3 patterns)_
