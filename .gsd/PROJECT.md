# Jira-Filter-Manager

## What This Is

A zero-friction Chrome extension that captures and restores Jira board filter states with one click. It operates entirely at the browser layer—no Jira API, no authentication, no backend—by exploiting Jira Cloud's URL-driven rendering model.

## Core Value

**Eliminate the cognitive tax of reconstructing Jira filter views. Save once. Restore instantly.**

Engineers, scrum masters, and tech leads switch between Jira filter views 10+ times per day. Jira's filter state lives in the URL and disappears on navigation. Bookmarks go stale. Saved filters are global, not board-contextual. This creates constant friction.

Jira-Filter-Manager solves this by treating the URL as the source of truth. Extract board ID from URL → store query params in `chrome.storage.local` → restore by updating tab URL. Jira's React SPA detects the URL change and re-renders the board. Pure client-side URL manipulation.

## Problem

**Daily pain points:**
- Re-applying the same sprint + assignee filters (daily, high impact)
- Losing filter context when switching tabs (multiple times/day)
- Bookmark clutter with stale Jira URLs (ongoing)
- Reconstructing JQL queries from memory (weekly, high impact)
- No per-board quick filter manager (persistent pain)

**Gap in existing solutions:**
- Jira Saved Filters: Global scope, not board-contextual, requires navigation away from board
- Browser Bookmarks: Become stale, no semantic naming, no board awareness
- Jira Dashboards: Too heavyweight for quick filter switching

## Who This Is For

**Primary:** Senior developers/tech leads who work across 2-4 Jira boards and switch between "My Work", "Review Queue", and "Sprint Overview" views 10+ times per day.

**Secondary:** Scrum masters monitoring board health across multiple views (blocked items, unassigned, by priority) and QA engineers switching between "Bugs by Priority", "Assigned to Me", and "Ready for Test" during regression cycles.

## Success Looks Like

**v1.0 MVP:**
- I'm using it daily on my Jira boards
- My team validates it and reports issues
- Published to Chrome Web Store as open source
- Time to restore a filter: < 3 seconds
- Time to save a filter: < 15 seconds
- Filter save accuracy: 100% URL fidelity

## Architecture Constraints

**Locked tech decisions (ADRs documented in TRD):**
- **No build step:** Ship raw ES2022+ JavaScript (Chrome 88+ supports all needed features)
- **Vanilla JS/CSS:** No React/Vue/Svelte (popup has ~15 DOM elements, framework overhead not justified)
- **Content script as URL reader:** More reliable than `chrome.tabs.query()` during navigation
- **Raw query string storage:** Store URL query params verbatim, no parsing (future-proof, 100% fidelity)
- **`chrome.storage.local` over IndexedDB:** Purpose-built for extensions, 5MB quota sufficient

**Platform:** Chrome Extension Manifest v3 (Chrome/Edge/Brave/Opera support)

**Permissions (minimal):**
- `storage` — Read/write filter data to `chrome.storage.local`
- `activeTab` — Access current tab URL when popup opens
- `scripting` — Inject content script programmatically
- `host_permissions: ["https://*.atlassian.net/*"]` — Scoped to Jira Cloud only

**Components:**
- `manifest.json` — MV3 config
- `background.js` — Service worker (message routing only, no state)
- `content.js` — Runs on Jira pages, extracts board ID from `window.location`
- `popup.html/js/css` — Extension popup (vanilla DOM, ephemeral lifecycle)

**Data flow:**
- **Save:** Content script extracts `boardId` + query params from URL → popup stores in `chrome.storage.local` keyed by board
- **Apply:** Popup retrieves stored filter → `chrome.tabs.update(tabId, {url: boardUrl + params})` → Jira re-renders

## Known Constraints

- **Jira Cloud only:** URL structure differs in Server/Data Center
- **URL-dependent:** Relies on Jira's URL pattern (`/boards/{boardId}?{queryParams}`)
- **Storage limit:** 5MB `chrome.storage.local` quota (effectively unlimited for text data)
- **No metadata fetching:** Cannot resolve sprint names or user display names (stores raw params)
- **Testing scope:** Real Jira Cloud instances available for validation

## Requirements

### Validated

(None yet — greenfield project)

### Active

**Core functionality (MVP v1.0):**

- [ ] **Board Detection:** Automatically identify active Jira board from URL pattern `https://*.atlassian.net/jira/software/*/projects/*/boards/*`
- [ ] **Save Filter:** Capture full URL query string, user provides name (required, max 40 chars) and emoji icon (optional)
- [ ] **Filter List:** Display saved filters for current board (icon + name + timestamp), empty state when no filters, scrollable for 10+ filters
- [ ] **One-Click Apply:** Navigate active tab to saved URL on filter click (no confirmation, instant)
- [ ] **Delete Filter:** Hover to reveal delete affordance, single click to delete (no confirmation)
- [ ] **Popup UX:** Opens on icon click, detects board context, shows "not on board" state for non-board pages, keyboard accessible

**Technical requirements:**

- [ ] **Board ID Extraction:** Parse board ID from URL path using regex `/boards\/(\d+)/`
- [ ] **Query Param Preservation:** Store raw query string verbatim (no parsing, 100% fidelity)
- [ ] **Storage Schema:** Namespace by board ID (`board_123`), include filter metadata (id, name, icon, queryParams, baseUrl, createdAt, lastUsedAt)
- [ ] **Message Passing:** Popup ↔ content script protocol for board context detection
- [ ] **Error Handling:** Graceful degradation for non-board pages, content script not injected, storage failures
- [ ] **Performance:** Popup renders < 200ms, board detection < 50ms, storage read < 30ms

### v2 (Deferred)

- [ ] Filter reordering (drag-and-drop)
- [ ] Edit filter name/icon
- [ ] "Last used" sorting
- [ ] JSON export/import for sharing
- [ ] Filter groups/folders
- [ ] Firefox extension port

### Out of Scope

- **Cross-device sync** — `chrome.storage.sync` has 100KB quota (too small for filter data)
- **Sprint name resolution** — Requires Jira API authentication
- **Usage analytics** — Even local analytics deferred to v2
- **Jira Server/Data Center** — URL structure differs, focus on Cloud only
- **Filter sharing in v1** — Simple export/import deferred to v2

## Key Decisions

| Decision                     | Rationale                                                                 | Outcome   |
| ---------------------------- | ------------------------------------------------------------------------- | --------- |
| Vanilla JS, no build step    | Extension is 3 small files; build pipeline adds complexity with no benefit | ✅ Locked  |
| No framework (React/Vue)     | Popup has ~15 DOM elements; framework overhead not justified              | ✅ Locked  |
| Store raw query strings      | Parsing Jira params requires understanding semantics; raw is future-proof | ✅ Locked  |
| `chrome.storage.local` only  | Purpose-built for extensions, simpler API than IndexedDB                  | ✅ Locked  |
| Chrome Web Store + open source | Distribution strategy for broader reach and community contributions     | ✅ Locked  |
| Team validation before publish | Internal dogfooding to catch issues before public release                | ✅ Locked  |

## Evolution

This project follows requirement evolution:
- Active requirements start as hypotheses
- Validated when shipped and confirmed working
- Updated continuously based on team feedback
- PROJECT.md reflects current understanding

---

_Last updated: February 26, 2026 after initialization_
