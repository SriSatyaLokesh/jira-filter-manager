# Pitfalls Research

**Domain:** Chrome Extensions (Manifest v3)
**Researched:** 2026-02-26
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Service Worker State Loss (The MV3 Killer)

**What goes wrong:**
Service workers terminate after 30 seconds of inactivity. Any state stored in module-scoped variables (globals) is lost. Developers migrating from MV2 background pages expect persistent in-memory state.

```js
// ❌ WRONG: State lost when service worker terminates
let cachedFilters = [];
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'GET_FILTERS') {
    return cachedFilters; // Empty after service worker restarts
  }
});
```

**Why it happens:**
MV2 had persistent background pages that ran continuously. Developers mentally model service workers the same way. "It worked in MV2" creates false confidence.

**How to avoid:**
- **Never** store state in service worker variables
- Use `chrome.storage.local` for all persistent state
- Treat service workers as stateless message routers
- Load from storage on every request

```js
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
- "It works in testing but fails after 30 seconds"
- "Data disappears randomly"
- Variables declared at module scope in `background.js`
- Initial load works, subsequent requests fail

**Phase to address:**
**Phase 1 (Foundation)** - Architecture must establish "service workers are stateless" as core principle. Document in ADR. Add linting rule to flag module-scoped state.

---

### Pitfall 2: Missing `return true` in Message Listeners (Silent Failure)

**What goes wrong:**
Async message handlers that forget `return true` call `sendResponse()` on a closed channel. The call silently fails with no error. Manifests as "message passing doesn't work" that's hard to debug.

```js
// ❌ WRONG: sendResponse called on closed channel
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  fetchData().then((data) => {
    sendResponse({ data }); // Fails silently
  });
  // Missing: return true;
});
```

**Why it happens:**
Chrome's message passing API is callback-based, not promise-based. The `return true` keeps the message channel open for async responses. This is non-obvious API design that violates principle of least surprise.

**How to avoid:**
- **Always** return true from async message listeners
- Document this pattern in architecture docs
- Create helper wrapper that handles this automatically
- Add ESLint rule to detect missing `return true`

```js
// ✅ CORRECT: return true keeps channel open
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  fetchData().then((data) => {
    sendResponse({ data });
  });
  return true; // CRITICAL
});

// ✅ BETTER: Wrapper pattern
function asyncMessageListener(handler) {
  return (msg, sender, sendResponse) => {
    handler(msg, sender).then(sendResponse).catch(console.error);
    return true;
  };
}
```

**Warning signs:**
- Message passing works in synchronous cases but fails for async
- No errors in console but responses never arrive
- `sendMessage` promise never resolves
- Works with `await` chains but not with `.then()`

**Phase to address:**
**Phase 1 (Foundation)** - Establish message passing patterns upfront. Create utility functions before feature work begins. All inter-component communication uses these helpers.

---

### Pitfall 3: Content Script Injection Timing (Race Conditions on SPAs)

**What goes wrong:**
Content scripts injected at `document_start` or `document_end` run before React/Vue/Angular finish initialization. Reading DOM state or `window.location` may capture transitional state. Jira's SPA might show loading page URL, not final board URL.

```js
// ❌ WRONG: Reads URL before Jira finishes routing
// manifest.json: "run_at": "document_end"
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const boardId = extractBoardId(window.location.href);
  sendResponse({ boardId }); // May be wrong during navigation
});
```

**Why it happens:**
SPAs use client-side routing that modifies URL after page load. `document_end` fires when HTML loads, not when JavaScript frameworks complete initialization and routing.

**How to avoid:**
- Use `"run_at": "document_idle"` in manifest
- For critical data, poll until stable (check if URL stops changing)
- Listen to `popstate` events for SPA navigation
- Add retry logic with exponential backoff

```js
// ✅ CORRECT: document_idle waits for framework initialization
// manifest.json
{
  "content_scripts": [{
    "matches": ["https://*.atlassian.net/*"],
    "js": ["content.js"],
    "run_at": "document_idle" // ✅ React fully loaded
  }]
}

// ✅ BETTER: Wait for stable URL
async function waitForStableUrl(maxAttempts = 10) {
  let lastUrl = window.location.href;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(r => setTimeout(r, 100));
    if (window.location.href === lastUrl) return lastUrl;
    lastUrl = window.location.href;
  }
  return lastUrl;
}
```

**Warning signs:**
- Board ID extraction works "most of the time"
- Fresh page loads work, but in-app navigation fails
- URL captured is loading screen or intermediate route
- Works on manual testing but fails in automated tests

**Phase to address:**
**Phase 1 (Foundation)** - Content script injection strategy must be correct from day one. Changing timing later requires retesting entire extension. Add integration tests that verify board detection works after navigation.

---

### Pitfall 4: Storage Operations as Synchronous (Async Gotcha)

**What goes wrong:**
Developers treat `chrome.storage.local.get()` as synchronous, forgetting to await or use callbacks. Code reads undefined values and proceeds with broken state.

```js
// ❌ WRONG: storage.get is async
function getFilters(boardId) {
  const data = chrome.storage.local.get('filters'); // Returns Promise
  return data.filters?.[boardId] ?? []; // data is Promise, not object
}
```

**Why it happens:**
`localStorage` is synchronous in web dev. Chrome Storage API uses same naming but is async. Mental model mismatch for developers coming from web apps.

**How to avoid:**
- **Always** use `async/await` with storage operations
- Never mix callback and promise patterns
- Create storage service abstraction
- Add TypeScript or JSDoc types to catch this at dev time

```js
// ✅ CORRECT: await async operation
async function getFilters(boardId) {
  const data = await chrome.storage.local.get('filters');
  return data.filters?.[boardId] ?? [];
}

// ✅ BETTER: Service abstraction
const StorageService = {
  async get(key) {
    const data = await chrome.storage.local.get(key);
    return data[key];
  },
  async set(key, value) {
    await chrome.storage.local.set({ [key]: value });
  }
};
```

**Warning signs:**
- "Storage isn't saving data"
- Data shows as saved but reads back as undefined
- Works in first popup open but fails on subsequent opens
- Console shows Promise objects instead of data

**Phase to address:**
**Phase 1 (Foundation)** - Storage service must be implemented correctly before any feature uses it. All storage access must go through tested abstraction. Wrong patterns create bugs across entire codebase.

---

### Pitfall 5: URL Parsing Brittleness (Jira Structure Changes)

**What goes wrong:**
Hard-coded regex patterns break when Atlassian changes URL structure. Classic Jira boards vs. next-gen boards have different URL patterns. Workspace-specific customizations add parameters extension doesn't expect.

```js
// ❌ BRITTLE: Assumes exact path structure
function extractBoardId(url) {
  const match = url.match(/\/boards\/(\d+)$/);
  return match[1]; // Breaks if query params present
}

// ❌ BRITTLE: Assumes /jira/ path segment
function isJiraBoard(url) {
  return url.includes('/jira/software/projects/');
}
```

**Why it happens:**
Developers test against their own Jira instance. Different Jira products (Software vs. Service Desk), classic vs. next-gen boards, and company-specific setups have URL variations.

**How to avoid:**
- Use URL API for parsing, not string operations
- Use permissive regex (capture what you need, ignore rest)
- Return null gracefully for unrecognized patterns
- Test against multiple Jira board types
- Store raw query strings verbatim (don't parse params)

```js
// ✅ CORRECT: Uses URL API, handles query params
function extractBoardId(href) {
  const url = new URL(href);
  const match = url.pathname.match(/\/boards\/(\d+)/); // Doesn't require end anchor
  return match ? match[1] : null;
}

// ✅ CORRECT: Fail gracefully
function getBoardContext(href) {
  try {
    const url = new URL(href);
    const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
    if (!boardMatch) return null; // Not a board, that's OK
    
    return {
      boardId: boardMatch[1],
      baseUrl: `${url.origin}${url.pathname}`,
      queryParams: url.search.slice(1), // Raw string, no parsing
    };
  } catch {
    return null; // Invalid URL, fail gracefully
  }
}
```

**Warning signs:**
- Works on your Jira, fails for users
- Works for Software boards, fails for Service Desk
- Breaks when Atlassian rolls out new UI
- User reports "not detecting board" on valid boards

**Phase to address:**
**Phase 1 (Foundation)** - URL parsing is core to extension functionality. Must support multiple Jira variants from launch. Test against classic, next-gen, and different project types before shipping.

---

### Pitfall 6: Permission Scope Creep (activeTab vs tabs)

**What goes wrong:**
Requesting `tabs` permission when `activeTab` is sufficient. Chrome Web Store reviewers reject extensions with excessive permissions. Users hesitate to install due to scary permission warnings.

```json
// ❌ TOO BROAD: tabs permission exposes all tab metadata
{
  "permissions": ["tabs", "storage"],
  "host_permissions": ["<all_urls>"]
}
```

**Why it happens:**
`chrome.tabs` API documentation lists `tabs` permission prominently. Developers don't realize `activeTab` grants sufficient access for most use cases. Tutorials often use broader permissions for simplicity.

**How to avoid:**
- Start with **minimum** permissions
- Use `activeTab` instead of `tabs` (grants access on user action)
- Scope `host_permissions` to specific domains (`*.atlassian.net`)
- Document permission justification in manifest comments
- Test with minimal permissions throughout development

```json
// ✅ MINIMAL: only what's needed
{
  "permissions": [
    "storage",      // Persist filter data
    "activeTab",    // Read current tab URL, navigate tab
    "scripting"     // Inject content script (MV3 fallback)
  ],
  "host_permissions": [
    "https://*.atlassian.net/*"  // Scope to Jira only
  ]
}
```

**Warning signs:**
- Chrome Web Store review requests permission justification
- Users complain about scary permission warnings
- Permission model doesn't align with user-triggered actions
- Extension works on any website when it should be Jira-specific

**Phase to address:**
**Phase 1 (Foundation)** - Manifest permissions set project trajectory. Changing later requires CWS review and user trust recovery. Get it right before writing features. Document ADR for permission choices.

---

### Pitfall 7: Content Security Policy Violations (inline scripts/styles)

**What goes wrong:**
Using `onclick` attributes, inline `<script>` tags, or eval() violates Chrome's default CSP. Extension loads but features silently fail. Console shows CSP errors.

```html
<!-- ❌ CSP VIOLATION: inline event handler -->
<button onclick="saveFilter()">Save</button>

<!-- ❌ CSP VIOLATION: inline script -->
<script>
  const filters = [];
</script>

<!-- ❌ CSP VIOLATION: eval or new Function -->
<script src="popup.js"></script>
```

```js
// ❌ CSP VIOLATION: eval
const func = new Function('a', 'b', 'return a + b');
```

**Why it happens:**
Web developers use inline scripts regularly. Chrome extensions enforce strict CSP by default to prevent XSS. No warning until runtime.

**How to avoid:**
- **Never** use inline event handlers
- Use `addEventListener` in external JS files
- Load all JS from external files
- Avoid `eval()`, `new Function()`, `setTimeout(string)`
- Use external CSS files only

```html
<!-- ✅ CORRECT: external event handler -->
<button id="save-btn">Save</button>

<script src="popup.js"></script>
```

```js
// ✅ CORRECT: addEventListener in external JS
document.getElementById('save-btn').addEventListener('click', saveFilter);

// ✅ CORRECT: no eval
const add = (a, b) => a + b;
```

**Warning signs:**
- "Refused to execute inline script" in console
- Buttons don't respond to clicks
- Styles not rendering
- Code works when copied to regular webpage but fails in extension

**Phase to address:**
**Phase 1 (Foundation)** - CSP violations appear immediately on first feature. Establish external JS pattern from initial popup scaffold. Violations late in development require refactoring.

---

### Pitfall 8: Popup Lifecycle Misunderstanding (ephemeral state)

**What goes wrong:**
Treating popup as persistent component. Storing state in popup JS module variables and expecting it to persist. Popup is destroyed when closed, re-instantiated on each open.

```js
// ❌ WRONG: popup state doesn't persist
let currentBoardId = null;

async function initPopup() {
  if (currentBoardId) {
    // This branch never runs on subsequent opens
    loadFilters(currentBoardId);
  } else {
    currentBoardId = await getBoardId();
  }
}
```

**Why it happens:**
Popup window looks like a regular web page. Developers expect state to persist like SPA navigation. "It worked when I kept popup open during testing."

**How to avoid:**
- Treat popup as **completely stateless**
- Load ALL state from storage on every open
- Use `chrome.storage.local`, never popup variables for persistence
- Initialize fresh on each open

```js
// ✅ CORRECT: fresh initialization every time
async function initPopup() {
  const context = await getBoardContext();
  const filters = await StorageService.getFilters(context.boardId);
  renderFilters(filters);
}

// ✅ Run init on every popup open
document.addEventListener('DOMContentLoaded', initPopup);
```

**Warning signs:**
- "Works when popup stays open, fails when closed and reopened"
- Data shows on first open but not subsequent opens
- Testing always keeps popup open
- State only works within a single popup session

**Phase to address:**
**Phase 1 (Foundation)** - Popup architecture decisions made during scaffold phase. Wrong assumptions about lifecycle create bugs that appear in every feature. Test "close and reopen" in all workflows.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|------------------|----------------|-----------------|
| Global variables in service worker | Fast to write, easier to share data | State loss after 30s inactivity; impossible to debug | **Never acceptable** |
| Using `innerHTML` for user input | Shorter code than createElement | XSS vulnerability; CSP violations | Never with user input; OK for static trusted content |
| Requesting `tabs` instead of `activeTab` | Works everywhere without thinking | CWS rejection; user privacy concerns; trust loss | **Never** — always start minimal |
| Polling Jira DOM for changes | Works reliably for feature detection | High CPU usage; battery drain; poor UX | MVP only; must replace with event-based approach |
| Storing parsed query params | Easier to display to users | Parsing errors; breaks on new Jira param types | Never — store raw query strings only |
| Using `chrome.storage.sync` | Cross-device sync sounds valuable | 100KB quota; query params exceed limit quickly | Never for URL data; OK for small prefs |
| No error handling in message passing | "Happy path" works fine | Silent failures; impossible to debug; poor UX | Never — add handlers before features |
| Inline styles/scripts | Fast prototyping | CSP violations; XSS risks; refactor cost | Never — establish external pattern day 1 |

---

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| `chrome.tabs.update()` | Expecting instant navigation; checking tab state immediately | Navigation is async; use `tabs.onUpdated` listener or accept fire-and-forget |
| `chrome.tabs.sendMessage()` | Not handling content script not injected case | Wrap in try/catch; content script won't exist on non-Jira pages or fresh installs |
| `chrome.storage.local` | Treating as synchronous like localStorage | Always await; use async/await pattern consistently |
| `chrome.runtime.sendMessage()` | Forgetting `return true` in async handlers | Create wrapper function that always returns true |
| `window.location` in content script | Reading during SPA navigation transitions | Use `document_idle` timing; wait for stable URL |
| `chrome.tabs.query()` | Assuming query returns exactly one tab | Always check array length; handle empty results |
| Browser action click | Assuming popup always opens | Popup can be blocked by browser; provide fallback |
| `chrome.storage.onChanged` | Not filtering by key, reacting to all changes | Check which keys changed before processing |

---

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Large bundle sizes | Slow extension load; high memory usage | No frameworks; vanilla JS; tree-shake dependencies | >500KB total size |
| Synchronous storage reads | UI freezes; popup slow to open | Always async; load in parallel where possible | >100 filters or >1MB data |
| Polling patterns | High CPU; battery drain; Jira performance impact | Event-based updates; exponential backoff | Continuous polling |
| Storing base64 images | Storage quota exceeded; slow serialization | Store URLs or icon IDs, not data URIs | >50 filters with images |
| Deep object cloning | Slow filter operations; UI lag | Shallow clones; immutable patterns; only clone what changed | >100 filters |
| Loading all board filters on init | Slow popup open on large workspaces | Lazy load; virtual scrolling; pagination | >20 boards or >200 filters |
| DOM manipulation per filter | Slow render with many filters | DocumentFragment; batch DOM updates | >50 filters in list |
| No debouncing on search | Thrashing; poor UX during typing | Debounce 300ms; use requestIdleCallback for low priority | >30 filters |

---

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Using `innerHTML` with filter names | XSS if user includes `<script>` in name | Always use `textContent` or `createElement` |
| Broad host permissions (`<all_urls>`) | CWS rejection; privacy concerns; user distrust | Scope to `*.atlassian.net` only |
| Storing Jira session tokens | Token theft if storage compromised; unnecessary | Don't access tokens; operate on URLs only |
| Not sanitizing URLs before navigation | Open redirect; phishing; malicious site navigation | Validate URL is `*.atlassian.net` before `tabs.update` |
| Accepting arbitrary URLs in filters | Users could save non-Jira URLs; security/privacy risk | Validate baseUrl matches workspace pattern |
| Exposing chrome.storage to content script | Content script compromised; all filters stolen | Never give content script storage access |
| Including remote scripts | CWS rejection; remote code execution | All JS must be bundled; no CDN loading |
| Missing input validation | Filter names could DOS with 10MB strings | Max length validation; trim input |

---

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|------------------|
| No loading state during board detection | Popup appears broken; users click multiple times | Show "Detecting board..." spinner |
| No error message when not on board | Blank popup; confusion; bad reviews | Clear message "Navigate to a Jira board to save filters" |
| Closing popup immediately on save | No feedback; user unsure if it worked | Show success toast for 500ms before closing |
| No confirmation on delete | Accidental deletes; frustration; data loss | Show confirmation dialog or undo toast |
| Generic error messages | "Error saving filter" unhelpful for debugging | Specific errors: "Filter name too long (max 40 chars)" |
| No empty state | Blank list when no filters saved; poor first-run experience | Show "No filters yet" with call-to-action |
| No indication of which board filters belong to | User confusion with multiple boards | Show board name or project key in filter metadata |
| Filters not sorted | Poor findability; chaos with many filters | Sort by last used, then creation date |
| No visual distinction between used/unused | Hard to find frequently-used filters | Different icon opacity or "last used" timestamp |
| No keyboard shortcuts | Power users frustrated; slow workflow | Enter to save, Escape to close, arrow keys to navigate |

---

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Message Passing:** Handler returns data synchronously — verify async handlers `return true`
- [ ] **Storage Operations:** Code calls `chrome.storage` — verify all calls are awaited
- [ ] **URL Parsing:** Board ID extracted from URL — verify handles query params, different board types
- [ ] **Content Script Injection:** Script reads DOM — verify `document_idle` timing used
- [ ] **Service Worker:** Variables declared in background.js — verify no module-scoped state
- [ ] **Popup Lifecycle:** Variables hold popup state — verify all state loaded from storage on init
- [ ] **Error Handling:** Happy path works — verify try/catch around all chrome API calls
- [ ] **Input Validation:** User can save filter — verify name length limit, trim whitespace
- [ ] **XSS Prevention:** Filter name displayed — verify uses `textContent`, not `innerHTML`
- [ ] **Permission Scope:** Extension accesses tabs — verify uses `activeTab`, not `tabs`
- [ ] **CSP Compliance:** UI works — verify no inline scripts, event handlers, or eval()
- [ ] **Navigation:** Applying filter updates URL — verify `chrome.tabs.update` with validated URL
- [ ] **Empty States:** Popup displays list — verify shows message when no filters or not on board
- [ ] **Storage Quota:** Filters save successfully — verify monitoring quota, warn at 80%
- [ ] **Board Isolation:** Filters scoped properly — verify filters namespaced by boardId
- [ ] **URL Validation:** baseUrl stored — verify is valid `*.atlassian.net` URL before persisting

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Service worker state loss | LOW | Move state to `chrome.storage.local`; test that service worker restart doesn't break features |
| Missing `return true` | LOW | Add to all async listeners; test message passing works |
| Wrong content script timing | MEDIUM | Change `run_at` in manifest; retest board detection across Jira page types |
| Storage treated as sync | MEDIUM | Add `async/await` to all storage calls; test popup doesn't read undefined |
| Brittle URL parsing | MEDIUM | Rewrite using URL API; collect failing URLs from users; test against all patterns |
| Permission scope too broad | HIGH | Remove excess permissions; CWS re-review (2-7 days); update justification docs |
| CSP violations | LOW | Move inline code to external files; convert event attributes to `addEventListener` |
| Popup lifecycle wrong | MEDIUM | Remove popup state variables; load from storage on every open; test close/reopen |
| XSS vulnerability | HIGH | Replace `innerHTML` with `textContent`; audit all user input rendering; add CSP tests |
| Storage quota exceeded | MEDIUM | Implement quota monitoring; offer bulk delete UI; warn users at 80% |

---

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Service worker state loss | Phase 1 (Foundation) | Service worker terminates after 30s; filters still load correctly |
| Missing `return true` | Phase 1 (Foundation) | All message passing works; responses arrive; no console errors |
| Content script timing | Phase 1 (Foundation) | Board detection works after in-app navigation; stable URL captured |
| Storage as synchronous | Phase 1 (Foundation) | All storage calls awaited; no Promise objects in variables |
| URL parsing brittleness | Phase 1 (Foundation) | Test against classic + next-gen boards; handles query params |
| Permission scope creep | Phase 1 (Foundation) | Manifest uses `activeTab`, not `tabs`; host_permissions scoped |
| CSP violations | Phase 1 (Foundation) | No inline scripts/styles; all event handlers use `addEventListener` |
| Popup lifecycle misunderstanding | Phase 2 (Core Features) | Close/reopen popup; filters still load; state not lost |
| No error handling | Phase 2 (Core Features) | Disconnect content script; popup shows error; no crashes |
| No input validation | Phase 2 (Core Features) | Try saving 10000 char name; emoji flood; special chars — all handled |
| XSS vulnerabilities | Phase 2 (Core Features) | Save filter name `<img src=x onerror=alert(1)>` — renders safely |
| No loading states | Phase 3 (Polish) | Slow network simulation; spinners appear; user never sees blank UI |
| No empty states | Phase 3 (Polish) | Fresh install; first board visit; clear messaging shown |
| Storage quota monitoring | Phase 3 (Polish) | Add 4.5MB of data; warning appears; offers solution |
| Performance with many filters | Phase 3 (Polish) | Test with 100+ filters; popup opens <200ms; no UI lag |

---

## Sources

**Manifest v3 Migration Resources:**
- Chrome Extensions MV3 Documentation (developer.chrome.com/docs/extensions/mv3/)
- MV3 Migration Checklist (official Chrome guide)
- "Manifest V3 Migration Issues" GitHub discussions (chromium extensions forums)

**Common Pitfall Sources:**
- Chrome Web Store rejection patterns (developer support forums)
- Extension security reviews (CWS policy violation reports)
- MV3 service worker lifecycle (Chrome DevRel blog posts)
- Content script timing issues (Stack Overflow, 2023-2025)
- Message passing gotchas (Chrome extension samples repo)

**Project-Specific Research:**
- Jira Cloud URL structure variations (Atlassian developer docs)
- Chrome Storage API quota patterns (Chrome API docs)
- activeTab vs tabs permission comparison (Chrome permission docs)
- CSP in extensions (Chrome security policy)

**Real-World Experience:**
- MV3 migration post-mortems from popular extensions (2023-2024)
- CWS review rejection patterns (developer forums)
- User reports of "works sometimes" issues (extension support channels)

---

_Pitfalls research for: Chrome Extensions (Manifest v3) — Jira-Filter-Manager_
_Researched: 2026-02-26_
_Research confidence: HIGH_
