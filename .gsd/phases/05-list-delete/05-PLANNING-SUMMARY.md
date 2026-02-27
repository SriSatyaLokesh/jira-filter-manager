# Phase 5 Planning Summary: Filter Management (List & Delete)

**Phase:** 5 - Filter Management (List & Delete)  
**Status:** Planning Complete  
**Plans Created:** 3 sequential execution plans  
**Total Tasks:** 19 tasks  
**Requirements Covered:** 12 (LIST-01 to LIST-07, DEL-01 to DEL-05)

---

## Overview

Phase 5 delivers the filter management UI, enabling users to view saved filters and delete unwanted ones. This completes the "save→view→delete" workflow before adding apply functionality in Phase 6.

**User Story:**
> As a Jira user, I want to see all my saved filters for the current board and delete ones I no longer need, so I can maintain an organized collection of frequently-used filter states.

---

## Plans Breakdown

### Plan 05-01: Filter List Rendering & Timestamps
**Goal:** Display saved filters with icon, name, and relative timestamps

**Tasks:** 7
1. Add filter list HTML structure
2. Add filter card CSS styles
3. Implement relative timestamp formatter (`formatRelativeTime()`)
4. Implement filter card renderer (`createFilterCard()`)
5. Implement filter list renderer (`renderFilterList()`)
6. Implement `showFilterList()` function
7. Update `initPopup()` to show filter list when filters exist

**Requirements:** LIST-01, LIST-02, LIST-07

**Key Features:**
- Card-based UI with emoji icon, name, timestamp
- Relative time format: "Just now", "2h ago", "3d ago"
- Automatic routing: empty state vs. filter list
- XSS prevention: `textContent` only, no `innerHTML`

**Deliverables:**
- Filter card rendering system
- Timestamp formatter (handles null for never-used filters)
- State management: `showFilterList()` function
- 300+ lines CSS (card styles, hover effects)
- 200+ lines JS (rendering logic)

---

### Plan 05-02: Delete Interaction & Animation
**Goal:** Enable filter deletion with hover-revealed icon and smooth animation

**Tasks:** 7
1. Add delete icon CSS (hover reveal, destructive styling)
2. Update filter card HTML to include delete button
3. Implement delete handler (`handleDeleteFilter()`)
4. Wire delete buttons to handler in `renderFilterList()`
5. Add error message for delete failures
6. Update `handleSaveSuccess()` to refresh list after save
7. Add keyboard support for delete (Delete/Backspace keys)

**Requirements:** DEL-01, DEL-02, DEL-03, DEL-04, DEL-05

**Key Features:**
- Delete icon (🗑️) appears on card hover
- Single-click delete (no confirmation)
- 300ms fade-out + slide animation
- Shows empty state if last filter deleted
- Keyboard accessible (Delete/Backspace)

**Deliverables:**
- Delete button with hover effects
- Animation: fade + slide + height collapse
- Error recovery (restore card if delete fails)
- List refresh after save/delete
- 100+ lines CSS (animations, button styles)
- 150+ lines JS (delete handler, event wiring)

---

### Plan 05-03: Scrollable List & Polish
**Goal:** Add scrolling for large lists and refine empty states

**Tasks:** 5
1. Add scrollable container CSS (max 400px, custom scrollbar)
2. Add scroll shadow indicators (gradients at top/bottom)
3. Implement scroll shadow logic (`updateScrollShadows()`)
4. Call `setupScrollObserver()` after rendering
5. Add ResizeObserver for dynamic height changes

**Requirements:** LIST-03, LIST-04, LIST-05, LIST-06

**Key Features:**
- Scrollable at 10+ filters (400px max height)
- Scroll shadows indicate more content
- Custom styled scrollbar (8px thin)
- ResizeObserver updates shadows after delete
- Smooth scroll behavior

**Deliverables:**
- Scrollable container with custom scrollbar
- Sticky gradient shadows (top/bottom)
- Scroll observer with resize handling
- 80+ lines CSS (scroll styles, shadows)
- 60+ lines JS (scroll logic, ResizeObserver)

---

## Implementation Strategy

**Sequential Execution Required:**
- Plan 05-01 must complete first (creates filter card structure)
- Plan 05-02 depends on 05-01 (adds delete to existing cards)
- Plan 05-03 depends on 05-02 (handles delete animations in scroll)

**Wave Structure:** N/A (sequential only)

**Estimated Time:**
- Plan 05-01: 45-60 minutes (rendering system)
- Plan 05-02: 30-45 minutes (delete interaction)
- Plan 05-03: 20-30 minutes (scrolling polish)
- **Total:** 95-135 minutes (~2 hours)

---

## Requirements Traceability

| Requirement | Plan | Description |
|-------------|------|-------------|
| LIST-01 | 05-01 | Popup displays saved filters for current board only |
| LIST-02 | 05-01 | Each filter shows: emoji icon, name, relative timestamp |
| LIST-03 | 05-03 | Filter list scrollable when more than 10 filters |
| LIST-04 | 05-03 | Empty state shown when no filters saved |
| LIST-05 | 05-03 | Empty state message clear and actionable |
| LIST-06 | 05-03 | Non-board state shows "Navigate to a Jira board" |
| LIST-07 | 05-01 | Popup loads all filters from storage on open |
| DEL-01 | 05-02 | Delete icon appears on filter hover |
| DEL-02 | 05-02 | Single click on delete icon removes filter |
| DEL-03 | 05-02 | Delete removes filter from storage immediately |
| DEL-04 | 05-02 | Delete animates filter out of list |
| DEL-05 | 05-02 | If last filter deleted, show empty state |

**Total:** 12/12 requirements covered (100%)

---

## Technical Architecture

### New Components

**JS Functions (9 new):**
1. `formatRelativeTime(timestamp)` - Convert timestamp to "2h ago" format
2. `createFilterCard(filter)` - Create filter card DOM element
3. `renderFilterList(filters)` - Render all filter cards
4. `showFilterList(boardContext)` - Show filter list state
5. `handleDeleteFilter(boardId, filterId, card)` - Delete with animation
6. `updateScrollShadows(container)` - Update shadow classes
7. `setupScrollObserver()` - Attach scroll/resize observers

**CSS Classes (15 new):**
- `.filter-list`, `.filter-list-items` - Containers
- `.filter-card` - Individual filter card
- `.filter-icon`, `.filter-info`, `.filter-name`, `.filter-timestamp` - Card layout
- `.filter-actions`, `.filter-delete` - Delete button
- `.deleting` - Delete animation state
- `.has-scroll-top`, `.has-scroll-bottom` - Scroll shadow indicators

**HTML Elements:**
- `#filter-list` - Filter list container (replaces placeholder)
- `#filter-list-items` - Inner container for scroll

### State Management

**New States:**
- Filter list visible (filters exist for board)
- Scroll shadows (top/bottom based on scroll position)
- Deleting animation (card fading out)

**State Transitions:**
```
Empty State
  ↓ (save first filter)
Filter List State
  ↓ (delete last filter)
Empty State

Filter List State
  ↓ (save filter)
Filter List State (re-rendered)

Filter List State
  ↓ (delete filter)
Filter List State (card animated out)
  ↓ (check remaining)
Empty State OR Filter List State
```

### Dependencies

**Requires (from previous phases):**
- Phase 3: `StorageService.getFilters()`, `StorageService.deleteFilter()`
- Phase 4: `cachedBoardContext`, `showEmptyState()`, `showToast()`, `ERROR_MESSAGES`

**Provides (for future phases):**
- Filter card rendering (Phase 6 will add click handlers for apply)
- List refresh logic (Phase 6 will update on apply)

---

## Testing Strategy

### Manual Testing Scenarios

**Filter List Rendering (Plan 05-01):**
1. Save 1 filter → appears in list with "Just now" timestamp
2. Save 3 filters → all shown in list, newest first
3. Close/reopen popup → filters persist
4. Filter with 40-char name → ellipsis applied
5. Filter never applied → shows "Never used" timestamp

**Delete Interaction (Plan 05-02):**
1. Hover filter → delete icon appears
2. Click delete → smooth fade-out animation
3. After animation → filter removed from storage
4. Delete last filter → empty state shown
5. Delete with keyboard (Delete/Backspace) → works correctly

**Scrolling (Plan 05-03):**
1. Save 10 filters → no scrollbar (fits in 400px)
2. Save 11 filters → scrollbar appears
3. Scroll down → top shadow appears
4. Scroll to bottom → bottom shadow disappears
5. Delete filters → shadows update correctly

### Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Filter list render | < 50ms | 100 filters rendered |
| Delete animation | 300ms | CSS animation duration |
| Scroll shadow update | < 16ms | 60fps scroll performance |
| Storage read | < 30ms | `getFilters()` operation |

### Accessibility Checklist

- [ ] Filter cards have `role="button"` and `aria-label`
- [ ] Delete buttons have descriptive `aria-label`
- [ ] Keyboard navigation: Tab to cards, Enter to apply (Phase 6)
- [ ] Delete via Delete/Backspace keys
- [ ] Screen reader announces filter count
- [ ] Scrollable region keyboard accessible

---

## Design System Integration

**Colors:**
- Card background: `var(--surface-secondary)`
- Card border: `var(--border-primary)`
- Hover background: `var(--surface-hover)`
- Delete button hover: Red tint (destructive action)
- Scrollbar: `var(--border-secondary)`

**Typography:**
- Filter name: 14px, font-weight 500
- Timestamp: 12px, tabular-nums
- Delete icon: 18px emoji

**Spacing:**
- Card padding: 12px 16px (matches save form)
- Card gap: 8px (matches emoji picker)
- List padding: 12px 16px (consistent with form)

**Animations:**
- Delete: 300ms (`--duration-normal`)
- Hover: 150ms (`--duration-fast`)
- Scroll shadows: 150ms fade

---

## Risk Assessment

**Low Risk:**
- Filter rendering: Straightforward DOM manipulation
- CSS styling: Standard card-based UI patterns
- Timestamp formatting: Pure function, no side effects

**Medium Risk:**
- Delete animation timing: Must coordinate CSS animation + storage deletion
- Scroll shadows: ResizeObserver compatibility (Chrome 64+, but target is 88+)
- State transitions: Empty ↔ List state must be seamless

**Mitigation:**
- Delete: Wait for animation complete before storage removal
- Scroll: Fallback gracefully if ResizeObserver unavailable (shadows just won't update dynamically)
- State: Centralized state functions (`showEmptyState`, `showFilterList`) prevent inconsistencies

---

## Verification Plan

**Post-Implementation:**
1. Create `05-VERIFICATION.md` with:
   - Manual test matrix (12 requirements)
   - Screenshot verification (filter list, delete animation, scroll shadows)
   - Performance measurements (render timing, animation smoothness)
   - Accessibility audit (keyboard, screen reader)

2. Test on multiple boards:
   - Board with 0 filters (empty state)
   - Board with 1-5 filters (no scroll)
   - Board with 15+ filters (scrollable)
   - Multiple boards (filter isolation)

3. Edge case testing:
   - Extremely long filter names (ellipsis)
   - All 16 emoji types (render correctly)
   - Rapid save/delete cycles (no race conditions)
   - Storage quota near limit (error handling)

---

## Success Metrics

**Functional:**
- ✅ All 12 requirements implemented
- ✅ 19/19 tasks complete
- ✅ Zero console errors on normal operations
- ✅ Graceful error handling on storage failures

**Quality:**
- ✅ Filter list renders in < 50ms (100 filters)
- ✅ Delete animation smooth (60fps, no jank)
- ✅ Scroll shadows update correctly on all interactions
- ✅ Keyboard accessible (WCAG 2.1 Level AA)

**User Experience:**
- ✅ Immediate visual feedback on all actions
- ✅ Clear empty state with actionable guidance
- ✅ Smooth animations enhance polish
- ✅ Scrolling intuitive with shadow indicators

---

## Next Phase Preview

**Phase 6: Apply Filter Flow**
- Click filter card → navigate to saved URL
- Update `lastUsedAt` timestamp
- Popup closes after navigation
- Visual feedback before close (brief highlight)
- Handles empty query params correctly

**Integration Points:**
- Filter cards already have click area (Plan 05-01)
- Timestamp shows `lastUsedAt` when available (ready for Phase 6 updates)
- Toast system can show "Filter applied" message

---

## Files Modified

**HTML (1 file):**
- `popup.html` - Filter list structure

**CSS (1 file):**
- `popup.css` - ~450 lines added (cards, delete, scroll, shadows)

**JS (1 file):**
- `popup.js` - ~450 lines added (rendering, delete, scroll logic)

**Total:** ~900 lines added, 0 lines removed

---

## Commit Strategy

Following git-integration.instructions.md per-task commits:

**Plan 05-01 (7 commits):**
1. `feat(05-01): add filter list HTML structure`
2. `feat(05-01): add filter card CSS styles`
3. `feat(05-01): implement relative timestamp formatter`
4. `feat(05-01): implement filter card renderer`
5. `feat(05-01): implement filter list renderer`
6. `feat(05-01): add showFilterList state function`
7. `feat(05-01): update initPopup to route filter list/empty state`

**Plan 05-02 (7 commits):**
1. `feat(05-02): add delete icon CSS with hover effects`
2. `feat(05-02): add delete button to filter cards`
3. `feat(05-02): implement delete handler with animation`
4. `feat(05-02): wire delete buttons to handler`
5. `feat(05-02): add delete error messages`
6. `feat(05-02): refresh list after save success`
7. `feat(05-02): add keyboard delete support`

**Plan 05-03 (5 commits):**
1. `feat(05-03): add scrollable container CSS`
2. `feat(05-03): add scroll shadow indicators`
3. `feat(05-03): implement scroll shadow logic`
4. `feat(05-03): call scroll observer after render`
5. `feat(05-03): add ResizeObserver for dynamic updates`

**Phase completion (1 commit):**
```
docs(05): complete Phase 5 - Filter Management (List & Delete)
```

**Total:** 20 commits (19 tasks + 1 phase summary)

---

**Planning Complete:** 2025-01-27  
**Ready for Execution:** Yes  
**Estimated Duration:** ~2 hours  
**Complexity:** Medium (rendering + animations + scroll dynamics)
