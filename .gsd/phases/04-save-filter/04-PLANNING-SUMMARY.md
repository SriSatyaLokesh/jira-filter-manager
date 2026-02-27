# Phase 4 Planning Summary

**Phase:** 04 - Save Filter Flow  
**Status:** Planning Complete ✅  
**Date:** February 27, 2026

---

## Planning Overview

Phase 4 broken into **3 sequential execution plans** with **20 total tasks**:

### 04-01: Save Filter UI & Input Controls
**Tasks:** 6  
**Focus:** UI foundation  
**Deliverables:**
- Save form HTML structure in popup.html
- Emoji picker component (12-16 emojis)
- CSS styles matching warm indigo design system
- Show/hide form based on board detection
- Emoji selection interaction logic

**Key Components:**
- Name input field (maxlength 40)
- Emoji picker grid (🔖 🚀 🎯 ⭐ 📌 🔥 💡 ✅ ⚡ 🎨 📊 🏁 🎯 💻 🔧 📝)
- Save button (initially disabled)

### 04-02: Filter Capture & Storage Integration
**Tasks:** 7  
**Focus:** Functional save flow  
**Deliverables:**
- Save button click handler
- Board context capture (reuse cached context)
- StorageService.saveFilter() integration
- Toast notification system (success/error)
- Error handling for storage failures
- Form reset after successful save

**Key Features:**
- Caches board context on popup open (performance)
- Stores raw query parameters verbatim (100% fidelity)
- Toast slides up from bottom, auto-dismisses after 2s
- Structured error logging with [Save] prefix

### 04-03: Input Validation & Visual Feedback
**Tasks:** 7  
**Focus:** UX polish & validation  
**Deliverables:**
- Real-time character counter (X/40)
- Input validation (required, max 40 chars after trim)
- Enable/disable save button based on validation
- Visual feedback (border colors, warning states)
- Whitespace trimming on save
- Form reset on successful save

**Key UX:**
- Counter turns amber at 38+ chars (warning)
- Save button disabled when invalid
- No error message for empty input (just disabled button)
- Validation feels instant (< 16ms)

---

## Requirements Coverage

**Total Phase 4 Requirements:** 13  
**Covered:** 13/13 (100%)

| Requirement | Plan | Description |
|-------------|------|-------------|
| SAVE-01 | 04-02 | User can save current filter when on board |
| SAVE-02 | 04-03 | Filter name required, max 40 chars |
| SAVE-03 | 04-01 | User can select emoji icon (optional, defaults 🔖) |
| SAVE-04 | 04-02 | Filter stores raw query params verbatim |
| SAVE-05 | 04-02 | Filter stores base board URL |
| SAVE-06 | 04-02 | Filter assigns UUID via crypto.randomUUID() |
| SAVE-07 | 04-02 | Filter records createdAt timestamp |
| SAVE-08 | 04-02 | Filter initializes lastUsedAt as null |
| SAVE-09 | 04-02 | Filters stored per board (namespaced) |
| SAVE-10 | 04-02 | New filter prepended to list (newest first) |
| SAVE-11 | 04-03 | Save button disabled when invalid |
| SAVE-12 | 04-02 | Success feedback via toast notification |
| ERR-06 | 04-03 | Invalid filter name → inline validation |

---

## Execution Strategy

**Sequential execution** (each plan depends on previous):

```
Wave 1: Plan 04-01 (UI foundation)
  ↓
Wave 2: Plan 04-02 (functional save)
  ↓
Wave 3: Plan 04-03 (validation polish)
```

**Rationale:**
- 04-02 needs form UI from 04-01 to wire save logic
- 04-03 needs working save from 04-02 to test validation

**Estimated Execution Time:** 2-3 hours (6-7 tasks per plan)

---

## Design Decisions

### Form Position
**Choice:** Top, below board header  
**Why:** Primary action should be prominent, no scroll required

### Emoji Picker
**Choice:** Simple horizontal grid, 12-16 emojis  
**Why:** No external deps, fast, sufficient for MVP

### Validation Timing
**Choice:** Real-time on keystroke (`input` event)  
**Why:** Instant feedback, modern UX pattern

### Toast Notifications
**Choice:** Bottom slide-up, auto-dismiss 2s  
**Why:** Non-blocking, standard pattern, action feedback

### Whitespace Handling
**Choice:** Trim on save, not in UI  
**Why:** Predictable behavior, user sees what they type

---

## Testing Coverage

**Manual Test Cases:** 26 across 3 plans
- TC1-6 (04-01): Form visibility, emoji selection, layout
- TC1-8 (04-02): Save operations, errors, storage isolation
- TC1-10 (04-03): Validation, character counter, edge cases

**Performance Targets:**
- Form render: < 50ms (part of popup < 200ms)
- Save operation: < 100ms
- Validation response: < 16ms (instant feel)
- Toast animation: 250ms

---

## Integration Points

**Phase 3 Integration:**
- Uses StorageService.saveFilter() ✅
- Uses ERROR_MESSAGES constant ✅
- Uses checkStorageQuota() for quota enforcement ✅

**Phase 2 Integration:**
- Uses board context detection (boardId, baseUrl, queryParams) ✅
- Reuses message passing helpers (getBoardContextWithTimeout) ✅

**Phase 5 Preview:**
After Phase 5 (List & Delete):
- handleSaveSuccess() will reload filter list
- Empty state transitions to filter list on first save
- For now: Form just clears (empty state remains)

---

## Files to Modify

### popup.html
- Add save form structure below `#board-header`
- Add emoji picker grid
- Add toast notification container

### popup.js
- Add handleSaveFilter() save logic
- Add getCurrentBoardContext() helper
- Add validateFilterName() validation
- Add toast notification functions
- Add emoji selection logic
- Wire up event listeners

### popup.css
- Style save form (`.save-form`, `.filter-name-input`)
- Style emoji picker (`.emoji-picker`, `.emoji-btn`)
- Style save button states (`:disabled`, `:hover`)
- Style character counter and validation errors
- Style toast notifications (slide-up animation)

**Estimated Lines Added:**
- HTML: ~40 lines
- CSS: ~150 lines
- JS: ~200 lines
- **Total: ~390 lines**

---

## Success Criteria

**Functional:**
- [ ] User can save filter with name and emoji on board page
- [ ] Filter stored per board with correct structure
- [ ] Form clears and shows success toast after save
- [ ] Storage errors handled gracefully (no crash)

**UX:**
- [ ] Save feels instant (< 350ms to feedback)
- [ ] Validation real-time, no lag
- [ ] Form fits within 320px width
- [ ] Visual polish (transitions, hover states, focus rings)

**Code Quality:**
- [ ] No hardcoded colors (CSS variables)
- [ ] Structured error logging ([Save] prefix)
- [ ] Reuses existing patterns (message passing, storage)
- [ ] No console errors

---

## Next Steps

Execute plans in order:

1. **04-01-PLAN.md** — Build save form UI
2. **04-02-PLAN.md** — Wire save functionality
3. **04-03-PLAN.md** — Add validation polish

After Phase 4 complete:
- Create 04-VERIFICATION.md (test all requirements)
- Plan Phase 5: Filter Management (List & Delete)

---

## Planning Notes

**Aesthetic Continuity:**
Phase 4 extends existing warm indigo design system from Phases 1-3. No new color palette needed. Focus on subtle shadows, smooth transitions, generous padding.

**Performance Focus:**
All operations target < 200ms popup render budget. Validation must be synchronous and fast (< 5ms). Toast animations CSS-only.

**Accessibility Deferred:**
Basic keyboard support (Tab, Enter) in Phase 4. Full ARIA labels, screen reader support in Phase 7 (Polish).

**Out of Scope:**
- Custom emoji upload (storage overhead)
- Duplicate filter detection (complex, v2 feature)
- Auto-suggest filter names (Jira API needed)
- Multi-step wizard (unnecessary friction)

---

**Planning Complete:** February 27, 2026  
**Ready for Execution:** Phase 4 - Save Filter Flow
