# Requirements

**Project:** Jira-Filter-Manager  
**Version:** 1.0 (MVP)  
**Last Updated:** February 26, 2026

## v1 Requirements

### Permissions & Security

- [ ] **PERM-01**: Extension requests only minimal permissions: `storage`, `activeTab`, `scripting`
- [ ] **PERM-02**: Host permissions scoped exclusively to `https://*.atlassian.net/*`
- [ ] **PERM-03**: Extension makes zero external network calls (no analytics, no APIs, no telemetry)
- [ ] **PERM-04**: All data stored exclusively in `chrome.storage.local` (local to device, not synced)

### Board Context Detection

- [ ] **CTX-01**: Content script extracts board ID from URL using pattern `/boards/(\d+)/`
- [ ] **CTX-02**: Content script extracts raw query parameters from `URL.search` (no parsing)
- [ ] **CTX-03**: Content script extracts base URL (origin + pathname) for filter restoration
- [ ] **CTX-04**: Content script extracts workspace name from hostname
- [ ] **CTX-05**: Content script responds to `GET_BOARD_CONTEXT` message from popup
- [ ] **CTX-06**: Content script returns `null` when not on a Jira board page
- [ ] **CTX-07**: Content script injection timing set to `document_idle` (after React SPA loads)

### Save Filter Flow

- [ ] **SAVE-01**: User can save current filter when on a Jira board page
- [ ] **SAVE-02**: Filter name is required input (max 40 characters)
- [ ] **SAVE-03**: User can select emoji icon (optional, defaults to 🔖)
- [ ] **SAVE-04**: Filter stores raw query parameters verbatim (no parsing)
- [ ] **SAVE-05**: Filter stores base board URL for restoration
- [ ] **SAVE-06**: Filter assigns unique ID using `crypto.randomUUID()`
- [ ] **SAVE-07**: Filter records `createdAt` timestamp using `Date.now()`
- [ ] **SAVE-08**: Filter initializes `lastUsedAt` as `null`
- [ ] **SAVE-09**: Filters stored per board using storage key `board_{boardId}`
- [ ] **SAVE-10**: New filter prepended to board's filter list (most recent first)
- [ ] **SAVE-11**: Save button disabled when filter name is empty or exceeds 40 chars
- [ ] **SAVE-12**: Successful save shows visual confirmation (brief highlight or toast)

### List Filters

- [ ] **LIST-01**: Popup displays saved filters for current board only
- [ ] **LIST-02**: Each filter shows: emoji icon, name, relative timestamp ("2h ago", "3d ago")
- [ ] **LIST-03**: Filter list scrollable when more than 10 filters
- [ ] **LIST-04**: Empty state shown when no filters saved for current board
- [ ] **LIST-05**: Empty state message: "No saved filters. Configure your board and save a filter."
- [ ] **LIST-06**: Popup shows "Navigate to a Jira board" message when not on board page
- [ ] **LIST-07**: Popup loads all filters from storage on open (ephemeral lifecycle)

### Apply Filter Flow

- [ ] **APPLY-01**: User can click any filter to apply it instantly
- [ ] **APPLY-02**: Apply constructs target URL: `baseUrl + '?' + queryParams`
- [ ] **APPLY-03**: Apply navigates active tab using `chrome.tabs.update(tabId, {url})`
- [ ] **APPLY-04**: Apply updates filter's `lastUsedAt` timestamp
- [ ] **APPLY-05**: Apply closes popup after navigation (standard extension UX)
- [ ] **APPLY-06**: Apply handles empty query params (navigates to base board URL)
- [ ] **APPLY-07**: Visual feedback on click (brief highlight before popup closes)

### Delete Filter Flow

- [ ] **DEL-01**: Delete icon appears on filter hover
- [ ] **DEL-02**: Single click on delete icon removes filter (no confirmation)
- [ ] **DEL-03**: Delete removes filter from storage immediately
- [ ] **DEL-04**: Delete animates filter out of list
- [ ] **DEL-05**: If last filter deleted, show empty state

### Storage Management

- [ ] **STOR-01**: Storage schema: `{ filters: { [boardId]: [filterArray] } }`
- [ ] **STOR-02**: Each filter object contains: `id`, `name`, `icon`, `queryParams`, `baseUrl`, `createdAt`, `lastUsedAt`
- [ ] **STOR-03**: Storage operations use `chrome.storage.local` exclusively (not `sync`)
- [ ] **STOR-04**: Storage namespaced by board ID prevents cross-board collisions
- [ ] **STOR-05**: Storage quota checked on save (warn user at 80% of 5MB limit)
- [ ] **STOR-06**: Storage operations handle failures gracefully (show error toast, don't crash popup)

### Message Passing

- [ ] **MSG-01**: Popup sends `GET_BOARD_CONTEXT` message to content script on open
- [ ] **MSG-02**: Content script responds with `{ type: 'BOARD_CONTEXT', payload: {...} | null }`
- [ ] **MSG-03**: Async message listeners return `true` to keep channel open
- [ ] **MSG-04**: Popup handles content script not responding (non-Jira page, first load)
- [ ] **MSG-05**: Message passing errors caught and logged (graceful degradation)

### UI & Interaction

- [ ] **UI-01**: Popup renders in < 200ms on open
- [ ] **UI-02**: Popup width: 320px, max-height: 500px
- [ ] **UI-03**: Keyboard accessible: Tab cycles through filters, Enter applies, Escape closes
- [ ] **UI-04**: Visual hierarchy: board name at top, filter list below, save form at bottom (or top)
- [ ] **UI-05**: Color scheme matches Chrome extension guidelines (light mode)
- [ ] **UI-06**: Emoji picker for icon selection (grid or simple input)
- [ ] **UI-07**: No JavaScript errors logged to console
- [ ] **UI-08**: CSS uses external stylesheet (no inline styles, CSP compliant)

### Manifest Configuration

- [ ] **MAN-01**: Manifest version: 3
- [ ] **MAN-02**: Extension name: "Jira-Filter-Manager"
- [ ] **MAN-03**: Extension version: "1.0.0"
- [ ] **MAN-04**: Service worker: `background.js` with `type: "module"`
- [ ] **MAN-05**: Content script matches: `["https://*.atlassian.net/*"]`
- [ ] **MAN-06**: Content script run timing: `"document_idle"`
- [ ] **MAN-07**: Popup: `default_popup: "popup.html"`
- [ ] **MAN-08**: Icons: 16px, 48px, 128px sizes provided
- [ ] **MAN-09**: Description: "Save and restore Jira board filter states with one click."

### Error Handling

- [ ] **ERR-01**: Content script not injected → show "not on Jira board" state
- [ ] **ERR-02**: Board ID extraction fails → show "not on board page" state
- [ ] **ERR-03**: Storage read failure → show error toast, don't crash
- [ ] **ERR-04**: Storage write failure → show error toast, surface to user
- [ ] **ERR-05**: Tab navigation failure → log error, keep popup open for retry
- [ ] **ERR-06**: Invalid filter name → inline validation, disable save
- [ ] **ERR-07**: Storage quota exceeded → warn user, offer bulk delete

### Performance

- [ ] **PERF-01**: Popup initial render: < 200ms
- [ ] **PERF-02**: Board context detection: < 50ms (synchronous URL parse)
- [ ] **PERF-03**: Storage read operation: < 30ms
- [ ] **PERF-04**: Filter apply (tab nav initiation): < 100ms
- [ ] **PERF-05**: Extension memory footprint: < 5MB

### Browser Compatibility

- [ ] **COMPAT-01**: Chrome 88+ fully supported
- [ ] **COMPAT-02**: Edge (Chromium) fully supported
- [ ] **COMPAT-03**: Brave fully supported
- [ ] **COMPAT-04**: Opera fully supported
- [ ] **COMPAT-05**: Extension loads without errors on all supported browsers

---

## v2 Requirements (Deferred)

### Power User Features (v1.1-v1.2)

- [ ] **PWR-01**: Keyboard shortcuts (`Alt+Shift+F` opens popup, `1-9` applies filter)
- [ ] **PWR-02**: Usage frequency tracking and sorting (surface most-used filters)
- [ ] **PWR-03**: Filter duplication ("Copy Sprint 98" → "Sprint 99")
- [ ] **PWR-04**: Filter search (fuzzy search by name)
- [ ] **PWR-05**: Edit filter name and icon after creation

### Import/Export (v1.2)

- [ ] **EXP-01**: Export all filters as JSON file
- [ ] **EXP-02**: Import filters from JSON file
- [ ] **EXP-03**: Merge imported filters with existing (no duplicates)
- [ ] **EXP-04**: Validation on import (schema check, error reporting)

### Advanced Features (v2.0+)

- [ ] **ADV-01**: Filter groups/folders ("Current Sprint", "Bug Triage")
- [ ] **ADV-02**: Query parameter hints (show "Sprint: 123" not raw URL)
- [ ] **ADV-03**: Stale filter detection (warn if sprint unchanged 3+ weeks)
- [ ] **ADV-04**: Bulk operations (delete all for board, rename multiple)

---

## Out of Scope

| Feature | Rationale |
|---------|-----------|
| **Cloud sync** | Privacy concerns (Jira URLs contain sensitive data), auth complexity, Chrome `storage.sync` quota limits (100KB insufficient for query params). Use export/import instead. |
| **Jira API integration** | Requires OAuth, token management, excessive permissions. Extension operates on URLs only (zero-trust, no authentication surface). |
| **Auto-apply filters** | Surprising behavior (unexpected navigation). User should explicitly choose when to apply. |
| **Real-time collaboration** | Scope creep, requires backend. Not aligned with local-only architecture. |
| **Filter sharing (in-app)** | Requires backend or sync mechanism. Use export/import for sharing instead. |
| **Sprint name resolution** | Requires Jira API. Raw sprint IDs sufficient for MVP. |
| **Custom icons (upload)** | Storage overhead, security risk (image parsing). Emoji sufficient for visual anchors. |
| **Dark mode** | Nice-to-have polish. Chrome's default light theme sufficient for MVP. |
| **Multi-board filter** | Single board context is the core value prop. Multi-board complicates UX. |
| **Firefox support (v1)** | Firefox has different MV3 implementation. Focus on Chromium browsers first. |

---

## Traceability

Requirements mapped to phases by roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PERM-01 to PERM-04 | Phase 1: Foundation | Not Started |
| CTX-01 to CTX-07 | Phase 2: Board Context | Not Started |
| SAVE-01 to SAVE-12 | Phase 4: Save Filter | Not Started |
| LIST-01 to LIST-07 | Phase 5: List & Delete | Not Started |
| APPLY-01 to APPLY-07 | Phase 6: Apply Filter | Not Started |
| DEL-01 to DEL-05 | Phase 5: List & Delete | Not Started |
| STOR-01 to STOR-06 | Phase 3: Storage | Not Started |
| MSG-01 to MSG-05 | Phase 2: Board Context | Not Started |
| UI-01 to UI-08 | Phase 7: Polish | Not Started |
| MAN-01 to MAN-09 | Phase 1: Foundation | Not Started |
| ERR-01, ERR-02 | Phase 2: Board Context | Not Started |
| ERR-03, ERR-04 | Phase 3: Storage | Not Started |
| ERR-05 | Phase 6: Apply Filter | Not Started |
| ERR-06 | Phase 4: Save Filter | Not Started |
| ERR-07 | Phase 7: Polish | Not Started |
| PERF-01 to PERF-05 | Phase 7: Polish | Not Started |
| COMPAT-01 to COMPAT-05 | Phase 1: Foundation | Not Started |

**Coverage Validation:**
- Total v1 Requirements: 87
- Requirements Mapped: 87
- Unmapped: 0
- Coverage: 100% ✅

---

## Success Criteria

**v1.0 is done when:**
- [ ] All v1 requirements implemented and tested
- [ ] Extension loads without errors on Chrome 88+
- [ ] I use it daily on my Jira boards
- [ ] My team validates it and reports no critical bugs
- [ ] Published to Chrome Web Store as open source
- [ ] Performance targets met (< 200ms popup render, < 3s filter restore)

---

_Last updated: February 26, 2026 after requirements definition_
