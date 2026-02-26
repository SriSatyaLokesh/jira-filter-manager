# Stack Research

**Domain:** Chrome Extension (Manifest v3)  
**Researched:** 2026-02-26  
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|-----------|---------|---------|-----------------|
| **Chrome Extension Manifest v3** | 3 (required) | Extension framework | Mandatory since Jan 2023. MV2 deprecated. MV3 enforces security-first architecture with service workers, host permissions, and reduced attack surface. |
| **Vanilla JavaScript** | ES2022+ | Application logic | Native browser APIs eliminate build pipeline. Chrome 88+ supports all needed features: `crypto.randomUUID()`, optional chaining `?.`, nullish coalescing `??`, `async/await`, `Promise.allSettled()`. |
| **Chrome Storage API** | chrome.storage.local | Data persistence | Purpose-built for extensions. 5MB quota (vs IndexedDB's complexity). Automatic serialization. Simple promise-based API. No SQL, no schema migrations. |
| **Chrome Extension APIs** | Stable (Chrome 88+) | Platform integration | `chrome.tabs`, `chrome.runtime`, `chrome.scripting` provide all needed tab management and messaging. Well-documented, battle-tested, no third-party alternatives exist. |
| **Vanilla CSS** | CSS3 + Custom Properties | Styling | No preprocessor needed for ~15 DOM elements. Custom properties enable theming. Faster than parsing framework styles. Grid and Flexbox handle all layout needs. |

### Supporting Libraries

**None.**

This is a **zero-dependency** project by design.

| Common Library | Why NOT Used | Vanilla Alternative |
|---------------|-------------|---------------------|
| `uuid` | Chrome provides `crypto.randomUUID()` natively | `crypto.randomUUID()` (standard Web Crypto API) |
| `date-fns` / `moment.js` | Only need `Date.now()` for timestamps | `Date.now()`, `new Date().toLocaleString()` for display |
| `lodash` | No complex data transformations needed | Array methods (`map`, `filter`, `find`), object spread |
| `axios` / `fetch` polyfill | No external network calls | N/A — extension makes zero HTTP requests |

**Rationale for zero dependencies:**

1. **Security**: Each dependency is an attack vector. Zero deps = minimal surface area for supply chain attacks
2. **Performance**: No bundle to parse. Popup loads <200ms
3. **Maintenance**: No dependency updates, no breaking changes, no `npm audit` fixes
4. **Size**: Three small JS files (~5KB total) load faster than a bundled framework (~50KB+)
5. **Simplicity**: Vanilla JS is more readable than framework abstractions for this scale

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **Chrome DevTools** | Debugging, storage inspection | Use `chrome://extensions/` → "Inspect views" for popup/background. Application tab shows `chrome.storage.local`. |
| **chrome://extensions/** | Load unpacked extension | Enable "Developer mode" to load from source directory. Live reload with ↻ button. |
| **VS Code** | Code editor | Optional: Chrome Extension LSP for `chrome.*` API autocomplete (not required). |
| **Playwright** (optional) | E2E testing | For automated testing if needed. Requires `--headed` mode (extensions don't work headless). |
| **Git** | Version control | Standard. See `.github/instructions/git-integration.instructions.md` for commit strategy. |

**No build tools required:**

- ❌ No Webpack, Vite, Rollup, esbuild
- ❌ No Babel, TypeScript compiler
- ❌ No npm scripts beyond optional test runners
- ✅ Ship raw ES2022+ JavaScript directly

**Why no build step works:**

1. Chrome 88+ (released Jan 2021) supports all ES2022+ features natively
2. Extension context is controlled environment (not public web with unknown browser matrix)
3. Three small files don't benefit from tree-shaking or minification
4. Debugging is easier with unminified source
5. Deployment is `git clone` → load unpacked → done

## Installation

```bash
# No installation needed for core development
# Just clone and load in Chrome

git clone <repo>
cd jira-filter-manager
# Open chrome://extensions/
# Enable "Developer mode"
# Click "Load unpacked"
# Select the directory

# Optional: If E2E tests are added
npm install --save-dev @playwright/test
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|------------|-------------|------------------------|
| **Vanilla JS** | React / Vue / Svelte | If popup has 50+ components, complex state trees, or heavy user interaction requiring virtual DOM. For ~15 DOM elements, frameworks add overhead with zero benefit. |
| **Vanilla CSS** | Tailwind / CSS-in-JS | If design system with hundreds of utility classes is needed. For small popup, utility classes are overkill. |
| **No build step** | TypeScript + bundler | If team size is 5+ developers needing strict typing. For solo/duo greenfield project, TS compile step adds friction without runtime safety. |
| **chrome.storage.local** | IndexedDB | If storing 100MB+ of data or need complex queries. Extension stores <1MB of text — storage API is perfect fit. |
| **chrome.storage.local** | chrome.storage.sync | If data should sync across devices. Query params can exceed 100KB sync quota. Local storage has 5MB quota. |
| **Service worker** | Persistent background page (MV2) | NEVER — MV2 is deprecated. Use service worker (MV3 requirement). |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Manifest v2** | Deprecated Jan 2023. Chrome Web Store rejects new MV2 extensions. Existing MV2 extensions stop working June 2024+. | Manifest v3 (required) |
| **`chrome.storage.sync`** | 100KB quota. Jira query params can exceed this (complex JQL filters). Also syncs to Google servers (privacy concern). | `chrome.storage.local` (5MB quota, device-local) |
| **`localStorage`** | Limited to 5-10MB, synchronous API (blocks main thread), not accessible from service worker. | `chrome.storage.local` (async, 5MB, service worker-safe) |
| **`XMLHttpRequest`** | Deprecated. Callback hell. Forbidden in service workers (MV3). | `fetch()` with async/await (not needed for this project — zero network calls) |
| **`eval()` / `new Function()`** | Violates Content Security Policy. Extension will fail to load. | Static code only. Avoid string-based code execution. |
| **jQuery** | 30KB overhead for DOM manipulation. Vanilla JS is faster and smaller for this scale. | Native DOM APIs (`querySelector`, `addEventListener`) |
| **Babel** | Chrome 88+ supports all needed ES2022+ features natively. Transpilation adds build step with zero benefit. | Ship ES2022+ directly |
| **Polyfills (core-js, etc.)** | Target browser is Chrome 88+. All features available natively. | Native APIs only |
| **Global variables** | MV3 service workers terminate when idle. State stored in globals is lost. | `chrome.storage.local` for all persistent state |

## Stack Patterns by Variant

**Standard Chrome Extension (this project):**

- Manifest v3 with service worker
- Content script reads page state (`window.location`)
- Popup UI manages user interaction
- `chrome.storage.local` persists data
- Zero external dependencies

**If project required external API calls:**

- Add `fetch()` in service worker
- Add `host_permissions` for API domains
- Use `chrome.identity` for OAuth if needed
- Still no axios/request libs needed — native `fetch()` is sufficient

**If project had 50+ popup components:**

- Reconsider framework (React/Vue)
- Add build step (Vite is fastest for dev)
- Bundle size matters less in extension context (installed locally)

**If project required cross-browser support:**

- Use WebExtension API polyfill
- Test on Firefox (different MV3 implementation)
- Namespace APIs under `browser.*` instead of `chrome.*`

## Version Compatibility

### Chrome Extension API Stability

| API | First Available | Status | Notes |
|-----|----------------|--------|-------|
| `chrome.storage.local` | Chrome 4 (2010) | Stable | Promise-based API available Chrome 88+. Callback API works all versions. |
| `chrome.tabs.query()` | Chrome 16 (2012) | Stable | No breaking changes. |
| `chrome.tabs.sendMessage()` | Chrome 26 (2013) | Stable | MV3 requires `return true` in async listeners. |
| `chrome.tabs.update()` | Chrome 16 (2012) | Stable | URL navigation is core API. |
| Service workers (MV3) | Chrome 88 (2021) | Required | Replaces persistent background pages. |
| `crypto.randomUUID()` | Chrome 92 (2021) | Stable | Web Crypto standard. No polyfill needed for Chrome 88+ if using fallback. |

### Chrome Version Support

**Target:** Chrome 88+ (January 2021)

**Why Chrome 88+:**

- First version with full MV3 support
- Promise-based chrome.storage API
- All ES2022 features available
- 3+ years old = 99.8% of Chrome users

**Features available in Chrome 88:**

| Feature | Support |
|---------|---------|
| `async/await` | ✅ Chrome 55+ |
| Optional chaining `?.` | ✅ Chrome 80+ |
| Nullish coalescing `??` | ✅ Chrome 80+ |
| Promise.allSettled() | ✅ Chrome 76+ |
| Dynamic import() | ✅ Chrome 63+ |
| BigInt | ✅ Chrome 67+ |
| Private class fields `#field` | ✅ Chrome 74+ |
| Top-level await | ✅ Chrome 89+ (can avoid if targeting 88) |

**Fallback for `crypto.randomUUID()` (Chrome 92+):**

```js
// Chrome 88-91 fallback
const uuid = crypto.randomUUID?.() ?? 
  ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
    (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
  );
```

Though `crypto.randomUUID()` is Chrome 92+, the project can use the fallback for Chrome 88-91 or simply require Chrome 92+ (still 2+ years old).

### Browser Compatibility Matrix

| Browser | MV3 Support | Extension Works | Notes |
|---------|------------|----------------|-------|
| Chrome 88+ | ✅ Full | ✅ Yes | Primary target |
| Edge 88+ (Chromium) | ✅ Full | ✅ Yes | Same runtime as Chrome |
| Brave (Chromium) | ✅ Full | ✅ Yes | Chromium fork, identical API |
| Opera (Chromium) | ✅ Full | ✅ Yes | Chromium fork |
| Vivaldi (Chromium) | ✅ Full | ✅ Yes | Chromium fork |
| Firefox 109+ | ⚠️ Partial | ⚠️ Needs port | Firefox MV3 differs: `browser.*` namespace, different service worker restrictions |
| Safari 14+ | ❌ Different API | ❌ No | Safari Web Extensions API is incompatible |

## Manifest v3 Architecture Patterns

### Service Worker (background.js)

**Pattern:** Lightweight message router only

```js
// MV3 service workers are ephemeral — they terminate when idle
// Do NOT store state in global variables

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Route messages between popup and content scripts
  // Minimal logic only
});

// No persistent state
// No long-running processes
// Chrome terminates service worker after 30s of inactivity
```

**Anti-patterns:**

```js
// ❌ WRONG: Global state lost when service worker terminates
let cachedData = [];

// ❌ WRONG: Infinite loops will be terminated
while (true) { /* ... */ }

// ❌ WRONG: setTimeout over 5 minutes fails
setTimeout(() => {}, 10 * 60 * 1000);
```

### Content Script (content.js)

**Pattern:** Read-only page interaction

```js
// Injected into Jira pages
// Has access to page DOM and window.location
// Cannot access chrome.storage directly (must message popup)

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_BOARD_CONTEXT') {
    const context = extractBoardContext(window.location.href);
    sendResponse({ type: 'BOARD_CONTEXT', payload: context });
  }
  return true; // CRITICAL: Keeps channel open for async sendResponse
});

function extractBoardContext(href) {
  const url = new URL(href);
  const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
  if (!boardMatch) return null;
  
  return {
    boardId: boardMatch[1],
    baseUrl: `${url.origin}${url.pathname}`,
    queryParams: url.search.slice(1),
    workspace: url.hostname.split('.')[0],
  };
}
```

**Why this pattern:**

- Content scripts run in isolated world (separate from page scripts)
- Can read DOM and `window.location` but not page variables
- Cannot access `chrome.storage` (requires messaging to popup/background)
- Injected per-tab, not global

### Popup (popup.js)

**Pattern:** Ephemeral UI controller

```js
// Popup lifecycle is short-lived
// Instantiated fresh every time user opens popup
// All persistent state goes in chrome.storage.local

const StorageService = {
  async getFilters(boardId) {
    const data = await chrome.storage.local.get('filters');
    return data.filters?.[boardId] ?? [];
  },
  
  async saveFilter(boardId, filter) {
    const data = await chrome.storage.local.get('filters');
    const filters = data.filters ?? {};
    filters[boardId] = [
      { ...filter, id: crypto.randomUUID(), createdAt: Date.now() },
      ...(filters[boardId] ?? [])
    ];
    await chrome.storage.local.set({ filters });
  }
};

// Popup-scoped state is fine (lost when popup closes)
let currentBoardId = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize UI
  const boardContext = await getBoardContext();
  if (!boardContext) {
    showNonBoardState();
    return;
  }
  
  currentBoardId = boardContext.boardId;
  const filters = await StorageService.getFilters(currentBoardId);
  renderFilters(filters);
});
```

**Why this pattern:**

- Popup closes when user clicks away
- State lost on close
- All persistent data must use chrome.storage
- Short lifecycle = simple state management

### Message Passing

**Pattern:** Request-response between popup ↔ content script

```js
// Popup sends request
const response = await chrome.tabs.sendMessage(tabId, { 
  type: 'GET_BOARD_CONTEXT' 
});

// Content script responds
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_BOARD_CONTEXT') {
    const data = extractBoardContext(window.location.href);
    sendResponse({ type: 'BOARD_CONTEXT', payload: data });
  }
  return true; // REQUIRED for async sendResponse
});
```

**Critical MV3 gotcha:**

- **MUST `return true`** in listener if using async `sendResponse`
- Without `return true`, message channel closes immediately
- `sendResponse` called on closed channel fails silently

## Sources

- **Chrome Developers Docs** — [developer.chrome.com/docs/extensions/mv3/](https://developer.chrome.com/docs/extensions/mv3/) — Official MV3 migration guide, API reference (HIGH confidence)
- **Copilot Instructions** — `.github/copilot-instructions.md` — Project-specific architectural decisions (HIGH confidence)
- **Technical Requirements Document** — `.github/docs/TRD.md` — Detailed technical architecture, storage schema, message protocol (HIGH confidence)
- **MDN Web Docs** — [developer.mozilla.org/en-US/docs/Web/JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) — ES2022+ feature compatibility (HIGH confidence)
- **Can I Use** — [caniuse.com](https://caniuse.com) — Chrome version feature support (HIGH confidence)

### Confidence Levels

| Recommendation | Confidence | Reasoning |
|---------------|-----------|-----------|
| Manifest v3 required | **HIGH** | Google mandate, no alternatives exist |
| Vanilla JS (ES2022+) | **HIGH** | Chrome 88+ supports all needed features natively |
| Zero dependencies | **HIGH** | Native APIs provide all needed functionality |
| chrome.storage.local | **HIGH** | Purpose-built for extensions, well-documented |
| No build step | **HIGH** | Three small files, ES2022+ native support, no bundling benefit |
| Chrome 88+ target | **MEDIUM-HIGH** | 3+ years old = 99.8% coverage; could target 92+ for native UUID |
| Service worker patterns | **HIGH** | MV3 requirement, well-documented anti-patterns |

### Research Methodology

1. **Primary sources:** Chrome Developer Documentation (official), project TRD and Copilot Instructions (project-defined architecture)
2. **Validation:** Cross-referenced Chrome API availability, ES2022+ feature support, MV3 patterns
3. **Constraints honored:** No frameworks, no build step, vanilla JS, zero external network calls
4. **Domain expertise:** Chrome Extension development patterns, Manifest v3 migration considerations, extension security model

---

_Stack research for: Jira-Filter-Manager (Chrome Extension)_  
_Researched: 2026-02-26_  
_Researcher: GSD Project Researcher_
