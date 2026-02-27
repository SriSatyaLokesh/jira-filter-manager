# Jira-Filter-Manager – Copilot Instructions

> **Context:** This is a production-grade Chrome Extension (Manifest v3) with zero external dependencies. Architecture decisions prioritize simplicity, security, and maintainability over framework convenience.

---

## 🎯 MANDATORY SKILLS - Read and Apply for ALL Code Generation

**CRITICAL:** Before writing ANY code, consult these skills. These are NOT optional—they define the quality bar for this project.

### Required Skill References

| Skill | Purpose | When to Apply |
|-------|---------|---------------|
| **[@.github/skills/frontend-design/SKILL.md](.github/skills/frontend-design/SKILL.md)** | Distinctive, production-grade UI design | ALL UI/CSS work - popup design, animations, layout, typography |
| **[@.github/skills/frontend-patterns/SKILL.md](.github/skills/frontend-patterns/SKILL.md)** | Modern frontend patterns & best practices | Component structure, state management, performance optimization |
| **[@.github/skills/chrome-dev-tools/SKILL.md](.github/skills/chrome-dev-tools/SKILL.md)** | Browser automation & debugging | Testing extension behavior, debugging, performance profiling |
| **[@.github/skills/coding-standards/SKILL.md](.github/skills/coding-standards/SKILL.md)** | Universal code quality standards | ALL code - naming, error handling, immutability, documentation |
| **[@.github/skills/continuous-learning-v2/SKILL.md](.github/skills/continuous-learning-v2/SKILL.md)** | Learning from sessions & evolving patterns | Project evolution, capturing learnings, building instincts |

### Skill Application Rules

**1. Frontend Design (UI/UX Work)**
- **ALWAYS** read before creating/modifying popup UI, CSS, or visual elements
- Choose BOLD aesthetic direction (no generic Inter/Roboto defaults)
- Implement distinctive typography, color schemes, and animations
- Match implementation complexity to aesthetic vision
- Use CSS variables for consistency
- Create memorable, context-specific designs

**2. Frontend Patterns (Code Structure)**
- **ALWAYS** apply when writing JavaScript/TypeScript
- Use composition patterns for reusable components
- Implement proper error boundaries
- Follow performance optimization patterns
- Use modern ES2022+ features idiomatically

**3. Chrome DevTools (Testing & Debugging)**
- Use for manual testing after implementation
- Leverage for performance profiling
- Capture screenshots for documentation
- Debug extension behavior in real Chrome environment
- Test cross-browser compatibility (Edge, Brave, Opera)

**4. Coding Standards (Code Quality)**
- **MANDATORY** for ALL code generation
- Clear, descriptive naming (no single letters)
- Comprehensive JSDoc documentation
- Try-catch blocks for all async operations
- Immutability patterns (spread operators, no mutations)
- Structured error logging: `[Component] method: details`
- Self-documenting code > excessive comments

**5. Continuous Learning (Evolution)**
- Observe and capture effective patterns during development
- Create instincts from repeated workflows
- Evolve successful patterns into reusable components
- Export/share learned behaviors for future phases
- Build project-specific knowledge base

### Enforcement

**Before ANY code generation:**
1. ✅ Identify which skills apply to current task
2. ✅ Read relevant skill sections
3. ✅ Apply patterns from skills
4. ✅ Verify code adheres to skill guidelines
5. ✅ Document any new patterns learned

**During code review:**
- Check for generic AI aesthetics (reject)
- Verify coding standards compliance (naming, error handling)
- Confirm frontend patterns usage (composition, immutability)
- Validate documentation quality (JSDoc completeness)

**Post-implementation:**
- Capture successful patterns as instincts
- Update project-specific guidelines
- Share learnings with future phases

---

## 1. Project Overview

**Jira-Filter-Manager** eliminates the cognitive tax of reconstructing Jira board filter views by capturing and restoring URL-encoded filter state through browser-native APIs.

### Architecture Philosophy

1. **Minimum Surface Area** — Every permission, API, and component that doesn't exist cannot break or be exploited.
2. **URL as Source of Truth** — Jira's URL is canonical. We store and restore URLs, not interpreted state.
3. **Browser-Native by Default** — Prefer native APIs (`crypto.randomUUID`, `URL`, `chrome.storage`) over libraries.

### Core Technical Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Language | Vanilla ES2022+ | Zero build step; all features available natively in Chrome 88+ |
| UI Framework | None (vanilla DOM) | ~15 DOM elements don't justify React/Vue overhead |
| Storage | `chrome.storage.local` | Purpose-built for extensions; 5MB quota is effectively unlimited for text data |
| State Management | Module-scoped variables | Popup lifecycle is ephemeral; no persistent in-memory state needed |
| Build Pipeline | None | Three small JS files; bundling adds complexity with zero user benefit |

### System Architecture

```
┌──────────────────────────────────────────────────────┐
│                   Chrome Browser                      │
│                                                       │
│  ┌─────────────────┐      ┌──────────────────────┐  │
│  │  Popup UI       │◄────►│ chrome.storage.local │  │
│  │  (popup.js)     │      │ (filter persistence) │  │
│  └────────┬────────┘      └──────────────────────┘  │
│           │                                           │
│           │ chrome.tabs.sendMessage                  │
│           ▼                                           │
│  ┌─────────────────┐      ┌──────────────────────┐  │
│  │ Content Script  │◄────►│  Jira Board Page     │  │
│  │ (content.js)    │      │  (*.atlassian.net)   │  │
│  └─────────────────┘      └──────────────────────┘  │
│                                                       │
│  ┌─────────────────┐                                 │
│  │ Service Worker  │  (message router only)          │
│  │ (background.js) │                                 │
│  └─────────────────┘                                 │
│                                                       │
│  External network calls: NONE                        │
└──────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Role | Critical Constraints |
|-----------|------|---------------------|
| **popup.js** | Entire UI; storage operations; tab navigation | Ephemeral lifecycle; instantiated fresh on every open |
| **content.js** | URL extraction from `window.location`; responds to popup queries | No DOM manipulation; no storage access; read-only |
| **background.js** | Lightweight message router | No persistent state (MV3 service workers terminate when idle) |
| **chrome.storage.local** | Single source of truth for all filter data | Only accessed by popup; never by content script |

## 2. Jira URL Anatomy & Extraction

Jira Cloud's URL structure is the foundation of the extension.

### URL Pattern

```
https://{workspace}.atlassian.net/jira/software/c/projects/{PROJECT}/boards/{boardId}?{queryParams}
```

### Component Extraction

| Component | Example | Extraction |
|-----------|---------|------------|
| `workspace` | `acme` | `URL.hostname.split('.')[0]` |
| `PROJECT` | `ENG` | Path regex group |
| `boardId` | `42` | `/boards\/(\d+)/` |
| `queryParams` | `sprint=123&assignee=abc` | `URL.search.slice(1)` |

### Board Context Extraction (content.js)

```js
/**
 * Extracts board context from current page URL.
 * Returns null if not on a board page.
 * @returns {{ boardId: string, baseUrl: string, queryParams: string, workspace: string } | null}
 */
function extractBoardContext(href) {
  const url = new URL(href);
  const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
  
  if (!boardMatch) return null;
  
  return {
    boardId: boardMatch[1],
    baseUrl: `${url.origin}${url.pathname}`,
    queryParams: url.search.slice(1), // strip leading '?'
    workspace: url.hostname.split('.')[0],
  };
}
```

### Query Parameter Types

Jira encodes filter state across multiple param types. We store the raw query string verbatim for 100% fidelity.

| Param | Example | Notes |
|-------|---------|-------|
| Sprint | `sprint=456` | Sprint ID (numeric) |
| Assignee | `assignee=currentUser()` | JQL function or user AAID |
| Label | `label=frontend` | Text value |
| Priority | `priority=High` | Enum value |
| Epic | `epic=ENG-101` | Issue key |
| Custom JQL | `jql=project%3DENG` | URL-encoded JQL |
| Quick filters | `quickFilter=12,13` | Comma-separated IDs |

**Critical:** Store raw query string, never parse. This ensures 100% fidelity on restore and future-proofs against new Jira param types.

## 3. Storage Architecture

### Schema Design

```js
// chrome.storage.local structure
{
  "filters": {
    // Key: boardId (string)
    "42": [
      {
        "id": "01929abc-def0-1234-5678-9abcdef01234", // crypto.randomUUID()
        "name": "My Sprint",                          // max 40 chars
        "icon": "🚀",                                 // single emoji
        "queryParams": "sprint=456&assignee=abc123",  // raw query string (no leading ?)
        "baseUrl": "https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42",
        "createdAt": 1709000000000,                   // Date.now()
        "lastUsedAt": 1709050000000                   // Date.now() on apply; null if never used
      }
    ]
  },
  "meta": {
    "version": 1,              // schema version for future migrations
    "installDate": 1709000000000
  }
}
```

### Storage Constraints

| Constraint | Value | Implementation Note |
|-----------|-------|---------------------|
| `chrome.storage.local` quota | 5MB | Effectively unlimited for text data |
| Max filter name | 40 chars | UI validation before save |
| Practical filter limit | ~10,000 | Per storage quota math |
| Schema version | `meta.version` | Enables future migrations |

### StorageService Module (popup.js)

```js
const StorageService = {
  async getFilters(boardId) {
    const data = await chrome.storage.local.get('filters');
    return data.filters?.[boardId] ?? [];
  },

  async saveFilter(boardId, filter) {
    const data = await chrome.storage.local.get('filters');
    const filters = data.filters ?? {};
    filters[boardId] = [
      { 
        ...filter, 
        id: crypto.randomUUID(), 
        createdAt: Date.now(), 
        lastUsedAt: null 
      },
      ...(filters[boardId] ?? []),
    ];
    await chrome.storage.local.set({ filters });
  },

  async deleteFilter(boardId, filterId) {
    const data = await chrome.storage.local.get('filters');
    const filters = data.filters ?? {};
    if (!filters[boardId]) return;
    filters[boardId] = filters[boardId].filter(f => f.id !== filterId);
    await chrome.storage.local.set({ filters });
  },

  async markUsed(boardId, filterId) {
    const data = await chrome.storage.local.get('filters');
    const filters = data.filters ?? {};
    const filter = filters[boardId]?.find(f => f.id === filterId);
    if (filter) {
      filter.lastUsedAt = Date.now();
      await chrome.storage.local.set({ filters });
    }
  },
};
```

### Storage Operations Best Practices

1. **Always use `chrome.storage.local`, not `sync`** — Query params can be large; `storage.sync` has 100KB quota
2. **Namespace by boardId** — Never use global keys; prevents collisions
3. **Use native `crypto.randomUUID()`** — No dependencies needed
4. **Handle quota gracefully** — Warn at 80% usage via `getBytesInUse()`

```js
// Check storage usage (5MB limit)
chrome.storage.local.getBytesInUse(null, (bytes) => {
  const usedMB = (bytes / (1024 * 1024)).toFixed(2);
  if (usedMB > 4) { // 80% of 5MB
    console.warn(`Storage at ${usedMB}MB / 5MB`);
  }
});
```

## 4. Message Passing Protocol

Communication between popup and content script uses a typed message protocol. MV3 requires strict adherence to async patterns.

### Message Types

```js
// Popup → Content Script
{ type: 'GET_BOARD_CONTEXT' }

// Content Script → Popup (response)
{
  type: 'BOARD_CONTEXT',
  payload: {
    boardId: '42',
    baseUrl: 'https://acme.atlassian.net/.../boards/42',
    queryParams: 'sprint=456&assignee=abc',
    workspace: 'acme',
  } | null  // null if not on a board page
}
```

### Popup Implementation (popup.js)

```js
async function getBoardContext() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_BOARD_CONTEXT' });
    return response?.payload ?? null;
  } catch {
    // Content script not injected (non-Jira page or first load)
    return null;
  }
}
```

### Content Script Handler (content.js)

```js
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== 'GET_BOARD_CONTEXT') return;
  
  const context = extractBoardContext(window.location.href);
  sendResponse({ type: 'BOARD_CONTEXT', payload: context });
  
  return true; // CRITICAL: Keeps message channel open for async sendResponse
});
```

**MV3 Gotcha:** The `return true` statement is mandatory. Without it, `sendResponse` will be called on a closed channel and silently fail.

## 5. Filter Application Flow

### Apply Filter Implementation

```js
async function applyFilter(filter) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  const targetUrl = filter.queryParams
    ? `${filter.baseUrl}?${filter.queryParams}`
    : filter.baseUrl;
  
  await chrome.tabs.update(tab.id, { url: targetUrl });
  await StorageService.markUsed(boardId, filter.id);
  
  // Standard UX: Close popup after navigation
  window.close();
}
```

**Why this works:** Jira Cloud is a React SPA. `chrome.tabs.update()` triggers a full URL change, which React Router detects and re-renders the board with new query parameters. No DOM manipulation, no Jira API — pure URL state management.

### Data Flow Diagrams

#### Save Filter Flow

```
User (on Jira Board)
  │
  ├─► Clicks extension icon
  │
  ▼
Popup Opens
  │
  ├─► sendMessage(GET_BOARD_CONTEXT) ──► Content Script
  │                                           │
  │                                           ├─ Parse window.location.href
  │                                           └─► sendResponse({ boardId, baseUrl, queryParams })
  │
  ├─► User enters filter name + selects emoji
  │
  ├─► User clicks "Save"
  │
  ├─► StorageService.saveFilter(boardId, { name, icon, queryParams, baseUrl })
  │         │
  │         └─► chrome.storage.local.set(...)
  │
  └─► UI updates with new filter in list
```

#### Apply Filter Flow

```
User (on same Jira Board)
  │
  ├─► Clicks extension icon
  │
  ▼
Popup Opens → Loads saved filters for boardId from storage
  │
  ├─► User clicks a saved filter
  │
  ├─► Construct URL: baseUrl + '?' + filter.queryParams
  │
  ├─► chrome.tabs.update(tabId, { url: constructedUrl })
  │         │
  │         └─► Jira React Router detects URL change
  │                   │
  │                   └─► Board re-renders with saved filter state
  │
  ├─► StorageService.markUsed(boardId, filterId) [async, fire-and-forget]
  │
  └─► window.close() — popup dismisses
```

## 6. Manifest v3 Configuration

### Complete Manifest

```json
{
  "manifest_version": 3,
  "name": "Jira-Filter-Manager",
  "version": "1.0.0",
  "description": "Save and restore Jira board filter states with one click.",
  "permissions": [
    "storage",
    "activeTab",
    "scripting"
  ],
  "host_permissions": [
    "https://*.atlassian.net/*"
  ],
  "background": {
    "service_worker": "background.js",
    "type": "module"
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
      "run_at": "document_idle"
    }
  ]
}
```

### Permission Justification

| Permission | Purpose | Why Minimal Alternative Isn't Enough |
|-----------|---------|--------------------------------------|
| `storage` | Read/write filter data to `chrome.storage.local` | Required for persistence; no alternative |
| `activeTab` | Access current tab URL; update tab URL on filter apply | `tabs` permission would expose all tabs — rejected |
| `scripting` | Inject content script programmatically (MV3 fallback) | Declarative content script used primarily |
| `https://*.atlassian.net/*` | Scope content script injection to Jira Cloud only | Could narrow to `/jira/software/*` but Atlassian uses varied URL structures |

### Permissions NOT Requested

| Permission | Why Excluded |
|-----------|--------------|
| `tabs` | Exposes metadata for all open tabs; `activeTab` is sufficient |
| `cookies` | No cookie access needed; extension operates on URLs only |
| `webRequest` / `declarativeNetRequest` | No network interception required |
| `history` | No browsing history access |
| `identity` | No OAuth or Google account access |
| `<all_urls>` | Scoped to `*.atlassian.net` only for security |

### Content Script Timing

`"run_at": "document_idle"` ensures Jira's React app has fully loaded before extracting board ID. Alternative values:

- `"document_start"` — Too early; DOM not ready
- `"document_end"` — DOM ready but React may not be hydrated
- `"document_idle"` — ✅ React fully initialized

## 7. Error Handling & Resilience

### Failure Modes

| Scenario | Detection | Recovery |
|----------|-----------|----------|
| Not on a Jira page | `sendMessage` throws | Show "Navigate to a Jira board" state in popup |
| On Jira but not a board (backlog/roadmap) | `boardId` is null | Show "Not on a board" empty state |
| Content script not yet injected | `sendMessage` catch → treat as non-board | Show non-board state |
| Storage read fails | `chrome.storage.local.get` rejects | Show error toast; do not crash popup |
| Storage write fails | `chrome.storage.local.set` rejects | Show error toast; surface to user |
| Filter name empty | Inline validation before save | Disable Save button until valid |
| Tab navigation fails | `chrome.tabs.update` rejects | Log to console; keep popup open for retry |
| Jira URL structure changes | `boardId` extraction returns null | Graceful degradation to non-board state |

### Input Validation

```js
// Filter name validation
function validateFilterName(name) {
  const trimmed = name.trim();
  if (!trimmed) return { valid: false, error: 'Name is required' };
  if (trimmed.length > 40) return { valid: false, error: 'Max 40 characters' };
  return { valid: true, value: trimmed };
}

// Safe DOM rendering (prevent XSS)
filterNameEl.textContent = filter.name; // ✅ Safe
// filterNameEl.innerHTML = filter.name; // ❌ NEVER use innerHTML for user input
```

### Storage Quota Monitoring

```js
async function checkStorageQuota() {
  const bytes = await chrome.storage.local.getBytesInUse(null);
  const usedMB = bytes / (1024 * 1024);
  const quotaMB = 5; // chrome.storage.local quota
  
  if (usedMB > quotaMB * 0.8) {
    console.warn(`Storage at ${usedMB.toFixed(2)}MB / ${quotaMB}MB (${(usedMB/quotaMB*100).toFixed(0)}%)`);
    // TODO: Show UI warning and offer bulk delete
  }
}
```

### Performance Targets

| Metric | Target | Implementation |
|--------|--------|----------------|
| Popup initial render | < 200ms | No framework overhead; vanilla DOM |
| Board context detection | < 50ms | Synchronous URL parse in content.js |
| Storage read | < 30ms | `chrome.storage.local` is fast for small data |
| Filter apply (tab nav) | < 100ms to initiate | `chrome.tabs.update` is async |
| Memory footprint | < 5MB | Vanilla JS, zero dependencies |

## 8. Testing Strategy

### Local Testing Workflow

1. **Initial Load**
   ```bash
   # Navigate to chrome://extensions/
   # Enable "Developer mode" (top-right toggle)
   # Click "Load unpacked"
   # Select the project directory containing manifest.json
   ```

2. **Testing a Filter Save**
   - Navigate to Jira board with filters applied
   - Click extension icon
   - Enter filter name, select emoji
   - Click Save
   - Verify filter appears in list
   - Check `chrome.storage.local` in DevTools → Application tab

3. **Testing a Filter Apply**
   - Navigate to same Jira board (change filters manually)
   - Click extension icon
   - Click saved filter
   - Verify URL updates and board re-renders with saved state

4. **Reload After Code Changes**
   - Go to `chrome://extensions/`
   - Find Jira-Filter-Manager
   - Click refresh icon ↻
   - Test changes (no browser restart needed)

### Edge Cases to Test

| Scenario | Expected Behavior |
|----------|-------------------|
| Board ID not in URL | Show "Not on a Jira board" message |
| Empty query params | Save base board URL (restore works correctly) |
| Special characters in filter name | Rendered safely via `textContent` (no XSS) |
| Storage approaching 5MB | Show warning; offer bulk delete |
| URL structure variation (classic vs next-gen) | Both variants extract `boardId` correctly |
| Content script not injected | Popup shows non-board state gracefully |
| Multiple boards in workspace | Filters remain isolated per board |

### Test Matrix

| Browser | Support | Test Coverage |
|---------|---------|---------------|
| Chrome 88+ | ✅ Primary | Full manual testing |
| Edge (Chromium) | ✅ Full | Smoke test on new builds |
| Brave | ✅ Full | Community-tested |
| Opera | ✅ Full | Community-tested |
| Firefox | ❌ v1.0 | Not tested (MV3 differences) |

### Manual Test Script

```
✓ Install extension from unpacked source
✓ Navigate to Jira board (e.g., /boards/123)
✓ Apply filters: sprint=Current, assignee=Me
✓ Open popup → Save filter "My Sprint" with 🚀
✓ Verify filter appears in list
✓ Change board filters (different sprint)
✓ Open popup → Click "My Sprint"
✓ Verify URL updates to saved state
✓ Verify board re-renders with correct filters
✓ Navigate to different board (/boards/456)
✓ Open popup → Verify empty state (no filters)
✓ Save filter on second board
✓ Return to first board → Verify original filters still present
✓ Delete a filter → Verify removed from list and storage
```

## 9. Security & Privacy

### Data Security

**What We Store:**
- Filter name (user-provided, max 40 chars)
- Emoji icon (single character)
- Board base URL (no auth tokens)
- URL query parameters (sprint IDs, assignee AAIDs, JQL)
- Timestamps (created, last used)

**What We DON'T Store:**
- Jira API tokens or OAuth credentials
- Cookies or session data
- Issue content, comments, or attachments
- User account details beyond what's in URLs

### Data Residency

All data stored exclusively in `chrome.storage.local`:
- Local to user's Chrome profile on their device
- Not synced to Google servers (unlike `chrome.storage.sync`)
- Not accessible to other extensions or websites
- Cleared when extension is uninstalled

### Network Security

**Zero external network requests.** No data sent to:
- Analytics services (Google Analytics, etc.)
- Atlassian APIs (no Jira API calls)
- Any backend (no backend exists)
- CDNs or asset servers

Only network activity: Chrome navigating the active tab to a Jira URL (same as clicking a bookmark).

### Content Security Policy

Extension enforces Chrome's default CSP:

```
Content-Security-Policy: script-src 'self'; object-src 'self'
```

This blocks:
- Inline scripts
- `eval()` or `new Function()` execution
- External script loading

### XSS Prevention

```js
// ✅ Safe: Uses textContent, not innerHTML
filterNameEl.textContent = filter.name;

// ❌ Unsafe: NEVER use innerHTML for user input
// filterNameEl.innerHTML = filter.name;
```

User input (filter name) rendered via `textContent` to prevent injection attacks.

### Enterprise Considerations

| Concern | Answer |
|---------|--------|
| Does it phone home? | No — zero external network calls |
| Does it store Jira tokens? | No — stores only URLs and user-defined names |
| Does it require Jira admin approval? | No — operates at browser layer only |
| Can it access data beyond what user sees? | No — no API access, no DOM reading |
| Is it open source? | Yes — full source available for audit |
| Chrome Enterprise Policy compatible? | Yes — can be allowlisted/blocklisted |

For full threat model, see: `.github/docs/PERMISSIONS_AND_SECURITY.md`

## 10. Common Pitfalls & Best Practices

### URL Parsing

**Pitfall:** Assuming uniform Jira URL structure  
**Reality:** Classic vs next-gen boards may have different path patterns  
**Solution:** Test against real Jira Cloud instances; handle null gracefully

```js
// ✅ Robust extraction with null handling
const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
if (!boardMatch) return null;

// ❌ Assumes match always succeeds
const boardId = url.pathname.match(/\/boards\/(\d+)/)[1]; // Throws if no match
```

### Storage Operations

**Pitfall:** Using global storage keys  
**Solution:** Always namespace by `boardId`

```js
// ✅ Namespaced by board
filters[boardId] = [...]

// ❌ Global key causes collisions
filters['all'] = [...]
```

**Pitfall:** Assuming storage operations are synchronous  
**Solution:** Use `async/await` or callbacks

```js
// ✅ Await async operation
const data = await chrome.storage.local.get('filters');

// ❌ Data will be undefined
const data = chrome.storage.local.get('filters');
console.log(data.filters); // undefined
```

### Service Worker Lifecycle

**Pitfall:** Storing state in service worker variables  
**Reality:** MV3 service workers terminate when idle  
**Solution:** All persistent state goes in `chrome.storage.local`

```js
// ❌ State lost when service worker terminates
let cachedFilters = [];

// ✅ State persists across service worker restarts
await chrome.storage.local.set({ filters: [...] });
```

### Message Passing

**Pitfall:** Forgetting `return true` in async listeners  
**Result:** `sendResponse` called on closed channel (silent failure)

```js
// ✅ Keeps channel open
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  doAsyncWork().then(sendResponse);
  return true; // Required!
});

// ❌ Channel closes before sendResponse
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  doAsyncWork().then(sendResponse);
  // Missing return true — sendResponse fails silently
});
```

### DOM Manipulation

**Pitfall:** Using `innerHTML` for user input  
**Risk:** XSS vulnerability  
**Solution:** Use `textContent` or `createElement`

```js
// ✅ Safe from XSS
el.textContent = userInput;

// ✅ Also safe
const span = document.createElement('span');
span.textContent = userInput;

// ❌ XSS risk
el.innerHTML = userInput;
```

### Code Organization

For vanilla JS projects, separate concerns into modules:

```
popup.js
├── StorageService     // chrome.storage operations
├── UIController       // DOM manipulation
├── MessageBus         // chrome.runtime.sendMessage
└── main()            // Initialization
```

Avoid monolithic files with mixed concerns.

---

## 11. Architecture Decision Records

### ADR-01: No Build Step

**Decision:** Ship raw ES2022+ JavaScript. No Webpack, Vite, or TypeScript compilation.

**Rationale:** Three small JS files don't justify build pipeline complexity. Chrome 88+ supports all needed ES2022 features natively (`crypto.randomUUID()`, optional chaining `?.`, nullish coalescing `??`, `async/await`).

**Trade-off:** No tree-shaking or dead-code elimination — acceptable given zero dependencies.

### ADR-02: Vanilla JS, No Framework

**Decision:** No React, Vue, or Svelte in the popup.

**Rationale:** ~15 DOM elements. Framework overhead (bundle size, virtual DOM reconciliation, lifecycle complexity) not justified. Vanilla DOM manipulation is faster to write and faster to run at this scale.

**Trade-off:** No reactive data binding. Mitigated by keeping popup state simple (one array of filters, two UI states).

### ADR-03: Content Script as URL Reader

**Decision:** Use content script to read URL, not `chrome.tabs.query()` in popup.

**Rationale:** `chrome.tabs.query()` with `activeTab` works but has edge cases during navigation (URL may not reflect fully-loaded Jira board state). Content script reads `window.location` from inside the page, always accurate for rendered state.

**Trade-off:** Requires content script injection on all `*.atlassian.net` pages (minor).

### ADR-04: Raw Query String Storage

**Decision:** Store filter state as raw URL query string, not parsed key-value pairs.

**Rationale:** Parsing Jira's query params requires understanding their semantics (sprint IDs, user AAIDs, JQL encoding). Storing raw strings is 100% faithful to original URL and future-proof against Jira adding new param types.

**Trade-off:** Cannot display human-readable filter metadata (e.g., sprint name). Accepted for MVP.

### ADR-05: `chrome.storage.local` over IndexedDB

**Decision:** Use `chrome.storage.local` as persistence layer.

**Rationale:** Chrome Storage API is purpose-built for extensions, supports `chrome.storage.onChanged` events, has simple promise-based wrapper. IndexedDB would add 2x code complexity for no benefit at this data scale.

**Trade-off:** 5MB storage cap — effectively unlimited for text-based filter data.

---

## 12. GSD Framework Integration

This project uses the [GSD (Get Stuff Done) framework](../.github/instructions/) for structured development:

- **Requirements**: See `.github/docs/PRD.md` and `.github/docs/TRD.md`
- **Planning**: Phases defined in `.gsd/ROADMAP.md` (when created)
- **Execution**: Task-based commits following `.github/instructions/git-integration.instructions.md`
- **Verification**: Checkpoints follow `.github/instructions/checkpoints.instructions.md`

### GSD Workflow Commands

- `/plan-phase.md {N}` — Plan Phase N from roadmap
- `/execute-phase.md {N}` — Execute all plans in Phase N
- `/verify-work.md` — Run conversational UAT

Refer to `.github/instructions/` for detailed GSD patterns.

---

## 13. Project Documentation

| Document | Purpose |
|----------|---------|
| `.github/docs/PRD.md` | Product requirements, user personas, MVP feature set |
| `.github/docs/TRD.md` | Technical architecture, manifest config, save/apply flows |
| `.github/docs/ARCHITECTURE.md` | High-level system design, component responsibilities, data flows |
| `.github/docs/PERMISSIONS_AND_SECURITY.md` | Security model, threat analysis, enterprise considerations |
| `.github/instructions/` | GSD framework rules (checkpoints, git commits, TDD, verification) |
| `README.md` | User-facing documentation, installation, usage |

---

## 14. Development Roadmap

If no source code exists yet:

1. **Phase 1: Foundation** — Scaffold `manifest.json`, `background.js`, `content.js`, `popup.html/js/css`
2. **Phase 2: Core Features** — Implement save/apply/delete logic
3. **Phase 3: Polish** — UI improvements, error handling, edge cases
4. **Phase 4: Advanced Features** — Export/import, filter groups, usage analytics

Check `.gsd/STATE.md` and `.gsd/ROADMAP.md` for current progress (created after GSD init).
