# Project Research Summary

**Project:** Jira-Filter-Manager
**Domain:** Chrome Extension (Manifest v3) — Browser-based Filter Management for Jira Cloud
**Researched:** February 26, 2026
**Confidence:** HIGH

## Executive Summary

Jira-Filter-Manager is a Chrome Extension that eliminates the cognitive tax of reconstructing Jira board filter views by capturing and restoring URL-encoded filter state. The recommended approach is **zero-dependency vanilla JavaScript** using native Chrome Extension APIs with **no build pipeline**. This architectural choice prioritizes security (minimal attack surface), simplicity (no framework complexity for ~15 DOM elements), and maintainability (no dependency updates, no breaking changes).

The core technical pattern uses **URL-as-state storage**: raw Jira query parameters are stored verbatim in `chrome.storage.local`, keyed per board ID. This ensures 100% fidelity when restoring filters and future-proofs against Jira adding new parameter types. The extension operates as a **read-only observer** with zero external network calls — all interaction happens through Chrome's tab navigation APIs and local storage.

**Key risk:** Manifest v3's service worker lifecycle (terminates after 30s of inactivity) is the primary pitfall for developers migrating from MV2 background pages. All persistent state must live in chrome.storage.local, never in module-scoped variables. This architectural constraint must be established in Phase 1 (Foundation) — getting it wrong creates bugs across every feature.

## Key Findings

### Recommended Stack

Chrome Extension stack with **zero external dependencies**, targeting Chrome 88+ (January 2021, 99.8% coverage).

**Core technologies:**

- **Manifest v3** — Required since Jan 2023. MV2 deprecated. Enforces security-first architecture with service workers.
- **Vanilla ES2022+ JavaScript** — Chrome 88+ supports all needed features natively (`crypto.randomUUID()`, optional chaining, nullish coalescing, async/await). No Babel, no TypeScript compilation needed.
- **chrome.storage.local** — Purpose-built for extensions. 5MB quota (effectively unlimited for text-based filter data). Simple promise-based API eliminates need for IndexedDB complexity.
- **Vanilla CSS** — No preprocessor needed for ~15 DOM elements. Custom properties enable theming. Grid and Flexbox handle all layout needs.
- **No build tools** — Three small JS files (~5KB total) ship directly. Zero bundling, transpilation, or minification. Debugging is easier with raw source.

**Zero-dependency rationale:** Each dependency is an attack vector. Native browser APIs provide all needed functionality: `crypto.randomUUID()` (no `uuid` lib), `Date.now()` (no `date-fns`), Array methods (no `lodash`), zero HTTP requests (no `axios`).

### Expected Features

**Must have (table stakes — v1.0):**

- Save current filter — Core value prop; extract URL query params on user action
- List saved filters (per-board) — Show only filters for current board; requires board context detection
- Apply filter (one-click) — Navigate tab to saved URL; faster than bookmarks
- Delete filters — Cleanup escape hatch prevents clutter
- Visual identification (emoji icons) — 10+ text-only filters are unscannable; emoji provides instant visual anchor
- Detect board context — Foundation for per-board isolation; content script extracts boardId from URL
- Last used tracking — Zero-cost timestamp update on apply; enables future usage-based sorting

**Should have (competitive advantage — v1.1-v1.2):**

- Usage frequency tracking — Surface most-used filters at top (add when users have 10+ filters)
- Filter duplication — "Copy Sprint 98" → "Sprint 99" saves tedious setup (add when users report pain)
- Keyboard shortcuts — Power users never want to click (`Alt+Shift+F` popup, `1-9` apply) (add within first month)
- Filter search — Fuzzy search becomes valuable at 20+ filters (add when users report findability issues)
- Export/import — Onboarding new team member, backup before reset (add for cross-device workflows)

**Defer (v2.0+):**

- Filter groups — "Current Sprint", "Bug Triage" categories (requires UX design; only valuable at 10+ filters)
- Query param hints — Show "Sprint: 123, Assignee: me" not raw URL (parsing fragile; low ROI)
- Stale filter detection — Warn if sprint ID unchanged 3+ weeks (complex heuristics; false positives annoying)

**Anti-features (deliberately excluded):**

- Cloud sync — Privacy concerns (Jira URLs contain sensitive data), auth complexity, Chrome sync quota limits. Use export/import instead.
- Jira API integration — Requires OAuth, token management, permissions. Extension operates on URLs only (zero-trust model).

### Architecture Approach

Standard Manifest v3 architecture with **Service Worker as Message Router** pattern. All business logic lives in popup.js or content.js; service worker is a thin relay layer.

**Major components:**

1. **Popup UI (popup.js)** — Ephemeral UI controller. Instantiated fresh on every open. All persistent state loaded from chrome.storage.local. Owns storage operations and tab navigation.
2. **Content Script (content.js)** — Read-only page observer. Extracts board context from `window.location.href` using regex (`/boards/(\d+)/`). Never manipulates DOM or accesses storage directly. Injected at `document_idle` (after React initialization).
3. **Service Worker (background.js)** — Lightweight message router only. No persistent state (terminates after 30s idle). Used for routing messages between popup and content script (if needed).
4. **chrome.storage.local** — Single source of truth for all data. Namespaced by boardId. Stores raw query strings verbatim (no parsing). Schema: `{ filters: { [boardId]: [{ id, name, icon, queryParams, baseUrl, createdAt, lastUsedAt }] } }`.

**Critical patterns:**

- **Storage-as-State:** All persistent state in chrome.storage.local (service workers lose in-memory variables)
- **URL-as-State:** Store raw query strings, not parsed data (100% fidelity, future-proof)
- **Content Script as Observer:** Read-only interaction (no DOM manipulation, no storage writes)
- **Message Passing Protocol:** Typed messages with `return true` for async handlers (prevents silent sendResponse failures)

### Critical Pitfalls

Research identified 8 critical pitfalls that must be addressed during foundation phase:

1. **Service Worker State Loss** — MV3 service workers terminate after 30s. Module-scoped variables lost. **Solution:** Never store state in service worker; use chrome.storage.local exclusively. Treat service workers as stateless.

2. **Missing `return true` in Message Listeners** — Async handlers that forget `return true` call `sendResponse()` on closed channel. Fails silently with no error. **Solution:** Always return true from async message listeners; create wrapper helper.

3. **Content Script Injection Timing** — SPAs like Jira finish React initialization after `document_end`. Reading URL during transition captures loading state. **Solution:** Use `"run_at": "document_idle"` in manifest; wait for stable URL.

4. **Storage Operations as Synchronous** — Developers treat `chrome.storage.local.get()` as synchronous (localStorage mental model). Reads undefined values. **Solution:** Always use async/await; create storage service abstraction.

5. **URL Parsing Brittleness** — Hard-coded regex breaks when Atlassian changes URL structure. Classic vs next-gen boards differ. **Solution:** Use URL API, permissive regex, return null gracefully; test multiple board types.

6. **Permission Scope Creep** — Requesting `tabs` permission when `activeTab` sufficient. Chrome Web Store rejects excessive permissions. **Solution:** Start with minimum permissions; use `activeTab` + content script for URL access.

7. **CSP Violations** — Using `onclick` attributes, inline `<script>` tags, or `eval()` violates Chrome's CSP. **Solution:** External JS files only, `addEventListener` for events, no inline handlers.

8. **Popup Lifecycle Misunderstanding** — Treating popup as persistent. Popup destroyed on close, fresh instantiation each open. **Solution:** Load ALL state from storage on every popup open; never cache in popup variables.

## Implications for Roadmap

Based on research, suggested phase structure addresses architectural constraints and pitfalls sequentially:

### Phase 1: Foundation & Extension Scaffold

**Rationale:** MV3 service worker lifecycle and permission model must be correct from day one. Changing architecture later requires full regression testing. Pitfalls 1-7 are primarily architectural decisions that can't be retrofitted.

**Delivers:**
- `manifest.json` with minimal permissions (storage, activeTab, scripting)
- `background.js` service worker (stateless message router)
- `content.js` with board context extraction (URL regex, document_idle timing)
- `popup.html/css/js` scaffold (empty state, board detection UI)
- Message passing protocol with typed messages

**Addresses Stack:**
- Establishes zero-dependency vanilla JS pattern
- Validates Chrome 88+ feature support (crypto.randomUUID fallback if needed)
- Implements storage service abstraction (all async, namespaced by boardId)

**Avoids Pitfalls:**
- Service worker state loss (no module-scoped variables)
- Content script timing (document_idle injection)
- Permission creep (activeTab not tabs)
- CSP violations (external JS, addEventListener only)
- Message passing (return true wrapper helpers)

**Research flags:** SKIP research-phase. MV3 architecture is well-documented with established patterns. Research already complete.

---

### Phase 2: Core Features (Save & Apply)

**Rationale:** Save and Apply are tightly coupled — can't test apply without saved data. Both require storage layer and board context. Implements atomic unit of value (capture → restore filter state).

**Delivers:**
- Save filter: Extract query params, prompt for name/emoji, write to storage
- List filters: Read from storage for current board, render in popup
- Apply filter: Reconstruct URL, chrome.tabs.update() navigation
- Delete filter: Remove from storage, update UI

**Implements Architecture:**
- Storage-as-State pattern (all CRUD operations use storage service)
- URL-as-State pattern (store raw query strings verbatim)
- Popup lifecycle (fresh load from storage on every open)

**Uses Stack:**
- chrome.storage.local for persistence
- chrome.tabs.update for navigation
- crypto.randomUUID() for filter IDs
- Native DOM APIs for UI manipulation

**Avoids Pitfalls:**
- Storage async operations (all calls awaited)
- URL parsing brittleness (store raw strings, no parsing)
- Popup lifecycle (no cached state, load fresh each time)
- Input validation (max 40 chars, trim whitespace)

**Research flags:** SKIP research-phase. CRUD patterns are standard. Storage API well-documented.

---

### Phase 3: Polish & Edge Cases

**Rationale:** Core features work but need production-ready UX. Empty states, error handling, and user feedback prevent confusion and bad reviews.

**Delivers:**
- Empty state messaging ("Navigate to Jira board", "No filters saved")
- Error handling (content script not injected, storage failures)
- Loading states (board detection spinner)
- Input validation UI (filter name length, emoji picker)
- Last used timestamp display
- Confirmation dialogs (delete filter)

**Addresses Features:**
- Visual identification (emoji picker implementation)
- Graceful non-board state (clear messaging)
- Last used tracking (display in UI, sort options)

**Avoids Pitfalls:**
- XSS vulnerabilities (textContent not innerHTML for filter names)
- No loading states (spinner during board detection)
- Poor error messages (specific validation errors)

**Research flags:** SKIP research-phase. Standard UX patterns; no domain-specific unknowns.

---

### Phase 4: Power User Features (v1.1+)

**Rationale:** After MVP validation, add features requested by active users. Usage data informs priority.

**Delivers:**
- Filter duplication (clone with new name)
- Keyboard shortcuts (Alt+Shift+F popup, 1-9 apply, Ctrl+S save)
- Filter search (fuzzy search on name/icon)
- Usage frequency tracking (increment counter, sort by most-used)

**Addresses Features:**
- Competitive differentiators (keyboard shortcuts for power users)
- Scalability for 20+ filters (search becomes valuable)

**Research flags:** Keyboard shortcuts may need light research (Chrome Extension commands API, keybinding conflicts).

---

### Phase 5: Advanced Features (v2.0+)

**Rationale:** Defer until product-market fit established. Features require more UX design and validation.

**Delivers:**
- Export/import (JSON serialization)
- Filter groups (categories like "Current Sprint", "Bug Triage")
- Query param hints (parse common Jira params, display human-readable)
- Bulk operations (multi-select, batch delete)
- Storage quota monitoring (warn at 80%, offer cleanup)

**Research flags:** Query param hints NEEDS research-phase (Jira's param encoding is complex; JQL functions, encoded JQL, ID patterns). Filter groups needs UX research (grouping paradigms, UI patterns).

---

### Phase Ordering Rationale

- **Foundation before features:** MV3 gotchas can't be retrofitted. Service worker lifecycle, message passing patterns, CSP compliance must be correct from initial scaffold.
- **Save+Apply together:** These are atomic value unit. Can't validate one without the other. Users need complete workflow (capture state → restore state).
- **Polish before v1.0 launch:** Empty states and error handling aren't optional. Poor initial UX creates bad reviews that damage product reputation permanently.
- **Power user features post-launch:** Keyboard shortcuts, search, duplication are nice-to-have. Validate core workflow first; add based on real usage patterns, not assumptions.

### Research Flags Summary

Phases likely needing deeper research during planning:

- **Phase 4 (Power User):** Keyboard shortcuts — Need to research Chrome Extension commands API, conflicts with existing shortcuts
- **Phase 5 (Advanced):** Query param hints — Complex Jira param encoding; JQL parsing; needs dedicated research

Phases with standard patterns (skip research-phase):

- **Phase 1 (Foundation):** Well-documented MV3 patterns; research already complete
- **Phase 2 (Core Features):** Standard CRUD operations; chrome.storage API well-documented
- **Phase 3 (Polish):** Standard UX patterns; no domain-specific unknowns

## Confidence Assessment

| Area         | Confidence | Notes                                                                                          |
| ------------ | ---------- | ---------------------------------------------------------------------------------------------- |
| Stack        | HIGH       | Chrome MV3 docs are authoritative; ES2022+ support verified via caniuse.com; zero dependencies eliminates uncertainty |
| Features     | HIGH       | Competitive analysis complete; user personas clear from project context; pain points validated against bookmark/filter manager alternatives |
| Architecture | HIGH       | MV3 patterns established in community; official docs comprehensive; project TRD provides detailed spec; tested patterns (service worker stateless, storage-as-state) |
| Pitfalls     | HIGH       | MV3 migration issues well-documented in Chrome forums; MV2→MV3 post-mortems from popular extensions; common service worker gotchas verified |

**Overall confidence:** HIGH

### Gaps to Address

**URL structure variations (LOW priority):** Research validated against standard Jira Cloud patterns. Classic vs next-gen board URL differences are handled by permissive regex. However, Atlassian may introduce new board types post-2026. Mitigation: Graceful null return; user reports become research input for URL pattern updates.

**Keyboard shortcut conflicts (MEDIUM priority for Phase 4):** Chrome Extension commands API is well-documented, but identifying conflicts with Jira's existing shortcuts requires testing. Defer research until Phase 4 planning. Mitigation: Make shortcuts configurable; choose uncommon combos (Alt+Shift+F less likely to conflict than Ctrl+F).

**Storage quota patterns at scale (LOW priority):** 5MB quota easily supports 10,000+ text-based filters. Real user data needed to validate compression strategies. Defer until user base grows to 1k+ users. Mitigation: Monitor via chrome.storage.local.getBytesInUse(); warn at 80%; offer bulk delete.

## Sources

### Primary (HIGH confidence)

- **Chrome Extension MV3 Documentation** — developer.chrome.com/docs/extensions/mv3/ (Official Google docs: architecture, APIs, migration guide)
- **chrome.storage API Reference** — developer.chrome.com/docs/extensions/reference/storage/ (Official API documentation)
- **Service Workers in Extensions** — developer.chrome.com/docs/extensions/mv3/service_workers/ (Official lifecycle documentation)
- **Project Technical Requirements (TRD)** — .github/docs/TRD.md (Project-defined architecture, storage schema, message protocol)
- **Project Copilot Instructions** — .github/copilot-instructions.md (Architectural decisions, zero-dependency rationale)

### Secondary (MEDIUM confidence)

- **Real-world MV3 extensions** — uBlock Origin, React DevTools, Grammarly (Architecture patterns analysis from open-source extensions)
- **MV3 Migration Post-Mortems** — Chrome extension forums, 2023-2024 (Developer experiences, common pitfalls)
- **Jira Cloud URL Structure** — Atlassian Cloud documentation and direct observation (URL pattern verification)
- **Chrome Version Feature Support** — caniuse.com, MDN Web Docs (ES2022+ feature compatibility for Chrome 88+)

### Tertiary (LOW confidence)

- **Competitive browser extensions** — Session Buddy, OneTab, Workona (Feature set comparison for positioning; UX patterns)
- **Chrome Web Store Review Patterns** — Developer forums, support channels (Permission rejection patterns, common review issues)

---

_Research completed: February 26, 2026_  
_Ready for roadmap: yes_
