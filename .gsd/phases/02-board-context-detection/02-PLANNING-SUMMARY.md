# Phase 2 Planning Summary

**Phase:** 02 - Board Context Detection  
**Status:** 📋 Planned  
**Planned Date:** February 27, 2026  
**Plans Created:** 3  
**Requirements Addressed:** 14 (CTX-01 to CTX-07, MSG-01 to MSG-05, ERR-01, ERR-02)

---

## Phase Overview

**Goal:** Content script extracts board context from Jira URLs and communicates with popup via message passing.

**Why This Phase:** Board context detection is the foundation for all per-board features. Save/apply/list operations depend on reliable `boardId` extraction and proper error handling.

---

## Plans Created

### Plan 02-01: Content Script URL Parsing Enhancement
**Wave:** 1 of 2  
**Dependencies:** Phase 1 complete  
**Requirements:** CTX-01, CTX-02, CTX-03, CTX-04, CTX-06, CTX-07 (6 requirements)

**Objective:** Enhance content script URL parsing to comprehensively extract board context from all Jira Cloud board URL variations.

**Key Tasks:**
1. Validate board ID extraction regex (`/boards/(\d+)/`)
2. Verify raw query parameter storage (verbatim, no parsing)
3. Harden base URL construction (trailing slashes, subpaths)
4. Validate workspace extraction
5. Enhance error handling (try-catch, null returns)
6. Add comprehensive JSDoc comments
7. Add inline test case documentation

**Deliverables:**
- Production-ready board context extraction
- Reliable null handling for non-board pages
- Comprehensive edge case coverage
- Inline test documentation

---

### Plan 02-02: Message Passing Protocol Completion
**Wave:** 1 of 2  
**Dependencies:** Plan 02-01 complete  
**Requirements:** MSG-01, MSG-02, MSG-03, MSG-04, MSG-05, CTX-05 (6 requirements)

**Objective:** Complete message passing protocol with robust error handling, timeout management, and structured logging.

**Key Tasks:**
1. Verify async listener return value (`return true` for channel)
2. Add message timeout handling (1000ms)
3. Enhance error handling in popup (structured by failure type)
4. Add response validation (check payload structure)
5. Improve console logging structure (standardized format)
6. Add JSDoc for message protocol
7. Add content script error handling

**Deliverables:**
- Reliable message passing with timeout
- Structured error handling for all failure modes
- Response validation preventing malformed data
- Protocol documentation in code

---

### Plan 02-03: Board Context UI States & Error Handling
**Wave:** 2 of 2  
**Dependencies:** Plans 02-01 and 02-02 complete  
**Requirements:** ERR-01, ERR-02, CTX-04, UI-01, UI-04, UI-07 (6 requirements)

**Objective:** Enhance popup UI states to display board context clearly and provide helpful guidance for non-board scenarios.

**Key Tasks:**
1. Add board context header (workspace + board ID display)
2. Enhance non-board state visual design (icon, messaging)
3. Enhance empty state visual design
4. Add loading state animation (CSS bouncing dots)
5. Add fade transitions between states
6. Add defensive error handling in state functions
7. Verify UI-01 performance target (< 200ms render)
8. Add CSS variable documentation

**Deliverables:**
- Board header with workspace and board ID
- Polished state designs with iconography
- Smooth transitions and animations
- Defensive error handling
- CSS documentation

---

## Wave Structure

**Wave 1 (Parallel Execution):**
- Plan 02-01: Content Script URL Parsing Enhancement
- Plan 02-02: Message Passing Protocol Completion

These plans can execute in parallel as they focus on different components (content script vs. popup) with minimal interaction.

**Wave 2 (Sequential Execution):**
- Plan 02-03: Board Context UI States & Error Handling

Depends on Wave 1 for reliable board context data and message passing.

---

## Requirements Coverage

| Requirement ID | Description | Plan |
|----------------|-------------|------|
| CTX-01 | Extract board ID using pattern `/boards/(\d+)/` | 02-01 |
| CTX-02 | Extract raw query parameters (no parsing) | 02-01 |
| CTX-03 | Extract base URL (origin + pathname) | 02-01 |
| CTX-04 | Extract workspace name from hostname | 02-01, 02-03 (display) |
| CTX-05 | Respond to `GET_BOARD_CONTEXT` message | 02-02 |
| CTX-06 | Return `null` when not on board page | 02-01 |
| CTX-07 | Content script timing: `document_idle` | ✅ Verified (Phase 1) |
| MSG-01 | Popup sends `GET_BOARD_CONTEXT` message | ✅ Complete (Phase 1) |
| MSG-02 | Content script responds with structured payload | ✅ Complete (Phase 1) |
| MSG-03 | Async listeners return `true` | 02-02 |
| MSG-04 | Handle content script not responding | 02-02 |
| MSG-05 | Message errors caught and logged | 02-02 |
| ERR-01 | Content script not injected → non-board state | 02-03 |
| ERR-02 | Board ID extraction fails → non-board state | 02-03 |

**Total:** 14 requirements (6 complete from Phase 1, 8 to be implemented in Phase 2)

---

## Success Criteria

**Functional:**
- ✅ Content script extracts board context from all Jira board URLs
- ✅ Popup shows current board context (workspace + board ID)
- ✅ Non-board Jira pages show "Not on a board" state
- ✅ Message passing handles content script timeout gracefully

**Technical:**
- ✅ Board ID extraction works for next-gen boards
- ✅ Query params stored verbatim (100% fidelity)
- ✅ Message timeout prevents hanging (1s max)
- ✅ All error scenarios handled gracefully

**Performance:**
- ✅ Board context detection: < 50ms
- ✅ Popup renders: < 200ms
- ✅ Message passing: < 1s (including timeout)

**Code Quality:**
- ✅ Comprehensive JSDoc documentation
- ✅ Inline test cases documented
- ✅ Structured console logging
- ✅ Defensive error handling

---

## Technical Decisions

### 1. Raw Query String Storage (ADR-03)
**Decision:** Store query parameters verbatim (no parsing).

**Rationale:** Jira's query params contain complex JQL, user AAIDs, function calls. Parsing would lose fidelity. Raw string storage guarantees 100% restoration accuracy and is future-proof.

### 2. 1 Second Message Timeout
**Decision:** Timeout content script response after 1000ms.

**Rationale:** 
- Content scripts inject within ~100-300ms on modern hardware
- 1s provides generous buffer for slower machines
- Longer timeouts make extension feel sluggish
- User can reopen popup if needed (rare case)

### 3. No Classic Board Support
**Decision:** Don't support classic boards (`rapidView=` URLs) in v1.0.

**Rationale:**
- Classic boards use different URL structure
- Being phased out by Atlassian
- Supporting both would double complexity
- Focus on next-gen boards for MVP

### 4. Emoji Icons Over SVGs
**Decision:** Use emoji for state icons (🧭, 🔖, 📋).

**Rationale:**
- Zero dependencies
- Consistent rendering across platforms
- Accessible by default
- Simpler for v1.0 (can upgrade to custom icons in v2.0)

---

## Dependencies

**Requires (from Phase 1):**
- Manifest with content script configuration ✅
- Basic content.js with `extractBoardContext()` ✅
- Popup structure with state management ✅
- Message passing listener structure ✅

**Provides (to Phase 3):**
- Production-ready board context extraction
- Reliable message passing protocol
- Polished UI states
- Board header for contextual display

---

## Testing Strategy

### Manual Testing (DevTools Console)

**URL Parsing Tests:**
```javascript
const testUrls = [
  'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42',
  'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42?sprint=123',
  'https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42/',
  'https://acme.atlassian.net/jira/software/c/projects/ENG/backlog',
];
```

**Message Passing Tests:**
- Navigate to Jira board → check board context extraction
- Navigate to non-board → verify null response
- Navigate to non-Jira page → verify timeout handling

**UI State Tests:**
- Test all three scenarios (board, non-board, non-Jira)
- Verify board header displays correctly
- Check console for render time (< 200ms)
- Confirm smooth transitions

### Integration Testing

Test scenarios:
1. Happy path: On Jira board with filters
2. Non-board: On Jira backlog/issue view
3. Non-Jira: On google.com
4. Race condition: Click icon before page fully loads

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Jira URL structure changes | Medium | Comprehensive regex testing; inline docs for future updates |
| Content script injection race | Medium | 1s timeout with graceful degradation |
| Invalid board context data | Low | Response validation; defensive error handling |
| Performance regression | Low | Performance logging; 200ms target monitoring |

---

## Estimated Effort

| Plan | Tasks | Estimated Lines of Code | Complexity |
|------|-------|------------------------|-----------|
| 02-01 | 7 | ~50 (enhancements + docs) | Low |
| 02-02 | 7 | ~100 (timeout + validation) | Medium |
| 02-03 | 8 | ~150 (HTML + CSS + JS) | Medium |
| **Total** | **22** | **~300** | **Medium** |

**Estimated Execution Time:** 2-3 hours (manual testing included)

---

## Files to Modify

| File | Changes | Plan |
|------|---------|------|
| content.js | Enhance extraction, add docs | 02-01 |
| popup.js | Add timeout, validation, error handling | 02-02 |
| popup.html | Add board header, enhance states | 02-03 |
| popup.css | Add animations, board header styles | 02-03 |

**No new files created.** Phase 2 enhances existing Phase 1 foundation.

---

## Next Steps

**To execute Phase 2:**
1. Run `/execute-phase.md 2` to execute all plans in sequence
2. OR execute plans individually:
   - `/execute-plan.md 02-01`
   - `/execute-plan.md 02-02`
   - `/execute-plan.md 02-03`

**Manual verification:**
- Test with real Jira boards (various URL patterns)
- Verify message passing timeout works
- Check UI states and board header display
- Confirm < 200ms render time
- No console errors

**Git commits:**
- Per-task commits during execution (GSD framework)
- Final plan completion commit with SUMMARY.md
- Phase completion commit after all plans done

---

## Notes

**Planning Approach:**
- Standard depth mode (3-5 plans per phase)
- Wave structure allows parallel execution where possible
- Each plan is independently executable
- Clear dependencies documented

**Phase 2 builds directly on Phase 1:**
- Phase 1 created the skeleton (basic extraction, message passing)
- Phase 2 hardens it for production (error handling, validation, UI polish)
- No architectural changes, only enhancements

**Focus on reliability:**
Phase 2 prioritizes robustness over features:
- Comprehensive error handling
- Edge case coverage
- Defensive programming
- Clear user guidance

This foundation ensures Phases 3-7 (storage, save, list, apply, polish) can build on solid ground.

---

_Phase 2 planning complete. Ready for execution._
