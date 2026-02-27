# Phase 6 Planning Summary: Apply Filter Flow

**Phase:** 6 - Apply Filter Flow  
**Status:** Planning Complete  
**Plans Created:** 2 sequential execution plans  
**Total Tasks:** 12 tasks  
**Requirements Covered:** 8 (APPLY-01 to APPLY-07, ERR-05)

---

## Overview

Phase 6 completes the core save→view→apply workflow by enabling one-click filter application. Users can click any saved filter to instantly navigate their active tab to the saved Jira board state.

**User Story:**
> As a Jira user, I want to apply my saved filters with a single click, so I can instantly restore complex board states without manually reconfiguring filters.

---

## Plans Breakdown

### Plan 06-01: Filter Click Handling & URL Construction
**Goal:** Add click handlers to filter cards and construct target URLs for navigation

**Tasks:** 6
1. Add click event handlers to filter cards
2. Implement `applyFilter()` function with URL construction
3. Handle empty query params (base URL navigation)
4. Add visual feedback on click (highlight animation)
5. Add apply error message to ERROR_MESSAGES
6. Update `renderFilterList()` to wire click handlers

**Requirements:** APPLY-01, APPLY-02, APPLY-06, APPLY-07

**Key Features:**
- Click anywhere on filter card (except delete button) to apply
- URL construction: `baseUrl + '?' + queryParams`
- Empty queryParams handled gracefully (navigate to clean board)
- Brief highlight animation before popup closes
- Stop propagation on delete button to prevent apply

**Deliverables:**
- Click handler with event delegation
- `applyFilter(filter, boardId)` function
- URL construction logic with null checks
- Visual feedback CSS (`.applying` state)
- ~80 lines CSS (highlight animation)
- ~120 lines JS (apply logic)

---

### Plan 06-02: Tab Navigation & Timestamp Tracking
**Goal:** Navigate active tab to saved URL and track usage timestamps

**Tasks:** 6
1. Implement tab navigation using `chrome.tabs.update()`
2. Add error handling for navigation failures
3. Update `lastUsedAt` timestamp via `StorageService.markUsed()`
4. Close popup after successful navigation
5. Add navigation failure recovery (keep popup open)
6. Test complete apply flow end-to-end

**Requirements:** APPLY-03, APPLY-04, APPLY-05, ERR-05

**Key Features:**
- Tab navigation via Chrome API (`chrome.tabs.update()`)
- Timestamp tracking (updates lastUsedAt on apply)
- Popup auto-closes on success (standard extension UX)
- Graceful error handling (navigation failures don't crash)
- Console logging for debugging navigation issues

**Deliverables:**
- `chrome.tabs.query()` + `chrome.tabs.update()` integration
- Error recovery flow (catch + log + keep popup open)
- `StorageService.markUsed()` call after navigation
- `window.close()` on successful apply
- ~100 lines JS (navigation + error handling)

---

## Implementation Strategy

**Sequential Execution Required:**
- Plan 06-01 must complete first (creates click handler and URL construction)
- Plan 06-02 depends on 06-01 (uses applyFilter function for navigation)

**Wave Structure:** N/A (sequential only)

**Estimated Time:**
- Plan 06-01: 30-40 minutes (click handling + URL logic)
- Plan 06-02: 25-35 minutes (tab navigation + timestamps)
- **Total:** 55-75 minutes (~1 hour)

---

## Requirements Traceability

| Requirement | Plan | Description |
|-------------|------|-------------|
| APPLY-01 | 06-01 | User can click any filter to apply it instantly |
| APPLY-02 | 06-01 | Apply constructs target URL: `baseUrl + '?' + queryParams` |
| APPLY-03 | 06-02 | Apply navigates active tab using `chrome.tabs.update(tabId, {url})` |
| APPLY-04 | 06-02 | Apply updates filter's `lastUsedAt` timestamp |
| APPLY-05 | 06-02 | Apply closes popup after navigation |
| APPLY-06 | 06-01 | Apply handles empty query params (navigates to base board URL) |
| APPLY-07 | 06-01 | Visual feedback on click (brief highlight before popup closes) |
| ERR-05 | 06-02 | Tab navigation failure logged, popup kept open for retry |

**Total:** 8/8 requirements covered (100%)

---

## Technical Architecture

### New Components

**JS Functions (1 new):**
1. `applyFilter(filter, boardId)` - Handle filter application with navigation

**Modified Functions:**
- `createFilterCard(filter)` - Add click handler for apply
- `renderFilterList(filters)` - Wire up apply click handlers

**CSS Classes (1 new):**
- `.filter-card.applying` - Highlight animation state

**No New HTML Elements** (reuses existing filter cards)

### State Management

**New States:**
- Applying animation (brief highlight before navigation)

**State Transitions:**
```
Filter List State
  ↓ (click filter card)
Applying State (highlight animation, 150ms)
  ↓ (navigation successful)
Popup Closed

Applying State
  ↓ (navigation failed)
Filter List State (error toast, popup stays open)
```

### Dependencies

**Requires (from previous phases):**
- Phase 5: `createFilterCard()`, `renderFilterList()`, filter card structure
- Phase 4: `cachedBoardContext`, `showToast()`, `ERROR_MESSAGES`
- Phase 3: `StorageService.markUsed(boardId, filterId)`
- Phase 1: Chrome Extension APIs (`chrome.tabs.query`, `chrome.tabs.update`)

**Provides (for future phases):**
- Complete save→view→apply workflow (Phase 7 can add polish)
- `lastUsedAt` tracking (Phase 7 can use for sorting)

---

## Testing Strategy

### Manual Testing Scenarios

**Click Handling (Plan 06-01):**
1. ✅ Click filter card → highlight animation plays (150ms)
2. ✅ Click delete button → delete triggers, NOT apply
3. ✅ Multiple rapid clicks → only first click processes
4. ✅ Keyboard navigation → Tab to card, Enter applies filter

**URL Construction (Plan 06-01):**
1. ✅ Filter with query params → URL: `baseUrl?sprint=456&assignee=abc`
2. ✅ Filter with empty query params → URL: `baseUrl` (no trailing ?)
3. ✅ Filter with special chars in URL → URL encoded correctly

**Tab Navigation (Plan 06-02):**
1. ✅ Click filter → Board re-renders with saved state (100% fidelity)
2. ✅ Popup closes automatically after navigation
3. ✅ Console logs: `[Apply] Navigating to: <URL>`

**Timestamp Tracking (Plan 06-02):**
1. ✅ Apply filter → Check storage: `lastUsedAt` updated to `Date.now()`
2. ✅ Timestamp updates on every apply (can apply same filter multiple times)
3. ✅ Filter card shows "Just now" after apply (timestamp visible on next open)

**Error Handling (Plan 06-02):**
1. ✅ Navigation fails (invalid URL) → Error logged, popup stays open
2. ✅ Tab not found → Error logged, toast shown
3. ✅ Storage update fails → Navigation succeeds anyway (timestamp optional)

---

## Edge Cases & Considerations

### URL Construction Edge Cases
- **Empty queryParams:** Navigate to `baseUrl` without trailing `?`
- **Special characters:** Assume Jira URLs are already encoded (don't double-encode)
- **Malformed URLs:** Catch errors from `chrome.tabs.update()` (invalid URL format)

### Navigation Edge Cases
- **User closes tab before apply:** `chrome.tabs.query()` returns empty array → error toast
- **User navigates away from Jira:** Apply still works (navigates back to Jira board)
- **Multiple boards open:** Apply affects active tab only (correct behavior)

### Timing Edge Cases
- **Popup closes before timestamp update:** Timestamp update is fire-and-forget (not awaited)
- **User reopens popup immediately:** New popup instance loads updated timestamp (Phase 5 renders it)

### Security Considerations
- **URL injection:** Filter URLs come from storage (user's own data), not external input
- **XSS prevention:** URLs never rendered as HTML (used only for navigation)
- **Permission scope:** `activeTab` permission allows navigation of current tab only

---

## Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Click to navigation | < 100ms | Time from click to `chrome.tabs.update()` call |
| Jira board load | N/A (Jira's perf) | Extension only triggers navigation |
| Popup close timing | Immediate | `window.close()` called sync after navigation |
| Error recovery | 100% | Navigation errors don't crash popup |
| URL fidelity | 100% | Saved URL exactly matches applied URL |

---

## Implementation Notes

### Click Handler Strategy
- Attach click handler to entire `.filter-card` element (not individual buttons)
- Use `e.target.closest('.filter-delete')` to detect delete clicks
- Stop propagation on delete button click to prevent apply

### Navigation Pattern
```javascript
async function applyFilter(filter, boardId) {
  try {
    // Construct URL
    const targetUrl = filter.queryParams 
      ? `${filter.baseUrl}?${filter.queryParams}` 
      : filter.baseUrl;
    
    // Get active tab
    const [tab] = await chrome.tabs.query({activeTab: true, currentWindow: true});
    
    // Navigate
    await chrome.tabs.update(tab.id, {url: targetUrl});
    
    // Update timestamp (fire-and-forget, don't await)
    StorageService.markUsed(boardId, filter.id).catch(e => 
      console.warn('[Apply] Timestamp update failed:', e)
    );
    
    // Close popup
    window.close();
  } catch (error) {
    console.error('[Apply] Navigation failed:', error);
    showToast(ERROR_MESSAGES.APPLY_FAILED.message, true);
    // Popup stays open for retry
  }
}
```

### Visual Feedback
- Add `.applying` class → triggers CSS animation
- 150ms highlight (fast enough to feel instant, slow enough to be visible)
- Remove class after navigation (though popup will close anyway)

---

## Dependencies Summary

**Phase 6 depends on:**
- Phase 1: Chrome Extension APIs (tabs, storage)
- Phase 2: Board context detection (validates apply on correct board)
- Phase 3: StorageService.markUsed() method
- Phase 4: ERROR_MESSAGES constant, toast system
- Phase 5: Filter card structure, renderFilterList()

**Phase 6 enables:**
- Phase 7: Polish & performance (complete workflow to measure)
- Future: Usage-based sorting (lastUsedAt data available)
- Future: Keyboard shortcuts (apply via hotkeys)

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Tab navigation fails silently | User confusion | Log error, show toast, keep popup open |
| User applies filter on wrong board | Confusing board state | Validate cached board context before apply |
| Popup closes before timestamp update | Lost usage data | Fire-and-forget timestamp update (non-blocking) |
| Multiple rapid clicks | Multiple navigations queued | Disable card after first click (or debounce) |
| URL encoding issues | Navigation to wrong page | Trust Jira's URL encoding (don't modify) |

---

## Next Steps After Planning

1. **Create `.gsd/phases/06-apply-filter/06-01-PLAN.md`** - Detailed task breakdown for click handling
2. **Create `.gsd/phases/06-apply-filter/06-02-PLAN.md`** - Detailed task breakdown for tab navigation
3. **Update STATE.md** - Mark Phase 6 planning complete
4. **Update ROADMAP.md** - Add planning completion timestamp
5. **Commit planning** - `docs(06): plan Phase 6 - Apply Filter Flow`
6. **Execute Phase 6** - Run `/execute-phase 6` or execute plans individually

---

## Sign-Off

**Planned By:** Copilot  
**Date:** February 27, 2026  
**Estimated Execution Time:** 55-75 minutes (~1 hour)  
**Ready for Execution:** Yes

**Notes:** Phase 6 is lightweight compared to Phases 4-5. Primary complexity is error handling for tab navigation. All underlying infrastructure (storage, board context, filter cards) already exists.
