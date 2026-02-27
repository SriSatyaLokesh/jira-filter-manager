# Phase 3 Planning Summary

**Phase:** 03 - Storage Architecture  
**Status:** 📋 Planned  
**Planned Date:** February 27, 2026  
**Plans Created:** 2  
**Requirements Addressed:** 8 (STOR-01 to STOR-06, ERR-03, ERR-04)

---

## Phase Overview

**Goal:** Implement storage schema, service layer, and error handling for chrome.storage.local operations.

**Why This Phase:** Storage layer is shared infrastructure for save/list/apply/delete features. Correct namespacing and error handling prevents data corruption. This phase establishes the foundation for all filter persistence operations.

**Strategic Importance:** Get storage wrong and every downstream feature inherits data integrity bugs. This phase ensures:
- Board-level namespacing prevents filter collisions
- UUID-based identity prevents accidental overwrites
- Async operations use proper error handling
- Quota monitoring prevents silent storage failures

---

## Plans Created

### Plan 03-01: Storage Schema & Service Layer
**Wave:** 1 of 1  
**Dependencies:** Phase 2 complete (board context detection)  
**Requirements:** STOR-01, STOR-02, STOR-03, STOR-04, STOR-05, STOR-06 (6 requirements)

**Objective:** Implement the complete storage schema and StorageService module with full CRUD operations for filter management.

**Key Tasks:**
1. Define storage schema structure (filters namespaced by boardId, meta)
2. Implement StorageService.getFilters() with board-level namespacing
3. Implement StorageService.saveFilter() with UUID generation and timestamps
4. Implement StorageService.deleteFilter() with safe removal
5. Implement StorageService.markUsed() for usage tracking
6. Add comprehensive JSDoc documentation
7. Add inline test documentation for each method

**Deliverables:**
- Complete StorageService module in popup.js
- Storage schema with board-level namespacing
- All CRUD operations (Create, Read, Update, Delete)
- UUID-based filter identity using crypto.randomUUID()
- Timestamp tracking (createdAt, lastUsedAt)
- Comprehensive documentation

**Technical Foundation:**
- Uses `chrome.storage.local` (5MB quota)
- Async/await for all storage operations
- Board-level namespacing: `filters[boardId]`
- Native `crypto.randomUUID()` for IDs
- Raw query param storage (no parsing)

---

### Plan 03-02: Error Handling & Quota Monitoring
**Wave:** 1 of 1 (can execute in parallel with 03-01 or sequentially)  
**Dependencies:** Plan 03-01 complete  
**Requirements:** ERR-03, ERR-04 (2 requirements)

**Objective:** Add comprehensive error handling for storage operations and implement storage quota monitoring with user-facing warnings.

**Key Tasks:**
1. Add try-catch blocks to all StorageService methods
2. Implement error logging with structured format
3. Create quota monitoring function (warn at 80% of 5MB)
4. Add quota check before save operations
5. Design user-facing error messages
6. Add error state handling in popup UI
7. Test error scenarios (quota exceeded, storage unavailable)

**Deliverables:**
- Try-catch wrappers for all storage operations
- Storage quota monitoring function
- User-facing error messages (ready for UI integration)
- Structured error logging
- Error recovery strategies
- Quota warning threshold (80% = 4MB)

**Error Scenarios Covered:**
- Storage API unavailable
- Quota exceeded (5MB limit)
- Read operation failures
- Write operation failures
- Invalid data structures
- Browser private mode (storage disabled)

---

## Wave Structure

**Single Wave (Flexible Execution):**
- Plan 03-01: Storage Schema & Service Layer (CORE)
- Plan 03-02: Error Handling & Quota Monitoring (SAFETY)

**Execution Strategy:**
- **Option A - Sequential:** Execute 03-01 first (foundation), then 03-02 (safety layer)
- **Option B - Parallel:** Both plans touch different concerns (storage logic vs error handling) and can be executed concurrently if desired

**Recommendation:** Sequential execution (Option A) for cleaner git history and logical progression. Error handling tests benefit from having the base StorageService implemented first.

---

## Requirements Traceability

### Storage Requirements (STOR-01 to STOR-06)

| ID | Requirement | Plan | Task |
|----|-------------|------|------|
| STOR-01 | Use chrome.storage.local (not sync) | 03-01 | Task 2 |
| STOR-02 | Board-level namespacing: filters[boardId] | 03-01 | Task 2, 3 |
| STOR-03 | UUID-based filter identity (crypto.randomUUID) | 03-01 | Task 3 |
| STOR-04 | Timestamp tracking (createdAt, lastUsedAt) | 03-01 | Task 3, 5 |
| STOR-05 | Raw query param storage (no parsing) | 03-01 | Task 3 |
| STOR-06 | Meta storage (version, installDate) | 03-01 | Task 1 |

### Error Requirements (ERR-03, ERR-04)

| ID | Requirement | Plan | Task |
|----|-------------|------|------|
| ERR-03 | Storage read errors show user-facing message (don't crash) | 03-02 | Task 1, 5 |
| ERR-04 | Storage write errors show user-facing message (don't crash) | 03-02 | Task 1, 5 |

---

## Success Criteria

**Phase Complete When:**
- [ ] StorageService module fully implemented with 4 methods (getFilters, saveFilter, deleteFilter, markUsed)
- [ ] All storage operations use board-level namespacing (no global keys)
- [ ] Filter IDs generated using crypto.randomUUID()
- [ ] All storage operations use async/await correctly
- [ ] Try-catch blocks on all storage operations
- [ ] Storage quota monitoring implemented (warn at 80% of 5MB)
- [ ] Error scenarios logged with structured format
- [ ] User-facing error messages designed (ready for UI integration)
- [ ] Code includes comprehensive JSDoc documentation
- [ ] No errors or warnings in browser console during normal operation

---

## Dependencies

**Requires from Phase 2:**
- Board context extraction (boardId, baseUrl, queryParams, workspace)
- Message passing protocol (getBoardContextWithTimeout)
- Board detection states (loading, non-board, empty)

**Provides for Phase 4 (Save Filter):**
- StorageService.saveFilter(boardId, filter) - ready to use
- Storage schema documented and stable
- Error handling patterns established
- Quota monitoring for save validation

**Provides for Phase 5 (List & Delete):**
- StorageService.getFilters(boardId) - returns filter array
- StorageService.deleteFilter(boardId, filterId) - removes filter
- Filter metadata (icon, name, timestamps) ready for rendering

**Provides for Phase 6 (Apply Filter):**
- StorageService.markUsed(boardId, filterId) - tracks usage
- Storage read operations for filter lookup

---

## Testing Strategy

**Unit-level Validation (this phase):**
1. Console logging verification (check chrome.storage.local structure)
2. DevTools Application tab inspection (confirm schema)
3. Manual CRUD operation testing (save/read/delete/update cycles)
4. Quota monitoring validation (trigger warning at 80%)
5. Error scenario testing (private mode, full storage)

**Integration Testing (Phase 4+):**
- Save filter flow end-to-end
- List filters with real UI
- Apply filter with navigation
- Delete filter with UI interaction

**Verification Commands:**
```javascript
// Inspect storage in browser console
chrome.storage.local.get(null, (data) => console.log(data));

// Check storage quota
chrome.storage.local.getBytesInUse(null, (bytes) => {
  const mb = (bytes / (1024 * 1024)).toFixed(2);
  console.log(`Storage: ${mb}MB / 5MB`);
});

// Clear storage (for testing)
chrome.storage.local.clear(() => console.log('Storage cleared'));
```

---

## Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Storage schema changes after Phase 4 | Medium | High | Document schema thoroughly; use meta.version for migrations |
| UUID collisions | Very Low | Medium | crypto.randomUUID() has 2^122 space (collision-resistant) |
| Quota exceeded during save | Low | Medium | Check quota before save (Plan 03-02) |
| Storage unavailable (private mode) | Low | High | Try-catch with user-facing error (Plan 03-02) |
| Async operations not awaited | Medium | High | Code review; verify all storage ops use await |

---

## Architecture Diagrams

### Storage Schema Structure

```
chrome.storage.local
└── filters: {
    ├── "42": [                          # Board ID namespace
    │   ├── {
    │   │   id: "uuid-1",                # crypto.randomUUID()
    │   │   name: "My Sprint",           # User-provided (max 40 chars)
    │   │   icon: "🚀",                  # User-selected emoji
    │   │   queryParams: "sprint=456",   # Raw URL query string
    │   │   baseUrl: "https://...",      # Full base URL for restoration
    │   │   createdAt: 1709000000000,    # Date.now()
    │   │   lastUsedAt: null             # Date.now() on apply | null
    │   │   },
    │   ├── { id: "uuid-2", ... }
    │   ]
    ├── "99": [ ... ]                    # Another board
    }
└── meta: {
        version: 1,                      # Schema version (for migrations)
        installDate: 1709000000000       # Date.now() on first install
        }
```

### StorageService API Surface

```javascript
const StorageService = {
  // READ: Get all filters for a board
  async getFilters(boardId: string): Promise<Filter[]>
  
  // CREATE: Save new filter (prepends to list)
  async saveFilter(boardId: string, filter: FilterInput): Promise<void>
  
  // DELETE: Remove filter by ID
  async deleteFilter(boardId: string, filterId: string): Promise<void>
  
  // UPDATE: Mark filter as used (timestamp)
  async markUsed(boardId: string, filterId: string): Promise<void>
}
```

**Type Definitions:**
```javascript
// Filter (stored)
{
  id: string,              // UUID (auto-generated)
  name: string,            // User input (max 40 chars)
  icon: string,            // Emoji (single char)
  queryParams: string,     // Raw URL query string (verbatim)
  baseUrl: string,         // Full board base URL
  createdAt: number,       // Date.now()
  lastUsedAt: number|null  // Date.now() | null
}

// FilterInput (for saveFilter)
{
  name: string,
  icon: string,
  queryParams: string,
  baseUrl: string
}
```

---

## Next Steps After Phase 3

With storage architecture complete:

1. **Phase 4 - Save Filter Flow**
   - UI for name input and emoji picker
   - Call StorageService.saveFilter() on button click
   - Visual confirmation on successful save
   - Input validation (max 40 chars, non-empty)

2. **Phase 5 - List & Delete Filters**
   - Render filter list from StorageService.getFilters()
   - Display icon + name + relative timestamp
   - Delete on hover using StorageService.deleteFilter()
   - Empty state when no filters exist

3. **Phase 6 - Apply Filter**
   - Click handler to navigate to saved URL
   - Call StorageService.markUsed() after navigation
   - Visual feedback on click
   - Window.close() after navigation

---

## Code Quality Standards

**Documentation:**
- JSDoc on all StorageService methods
- Parameter types and return types documented
- Example usage in comments
- Edge cases and error conditions noted

**Error Handling:**
- Try-catch on all async storage operations
- Structured logging format: `[StorageService] Operation: Details`
- User-facing error messages (not raw exceptions)
- Graceful degradation (show empty state on errors)

**Testing Indicators:**
- Console logs for verification
- Inline test case documentation
- Manual test scenarios documented in plan

**Performance:**
- All storage operations < 30ms (chrome.storage.local is fast)
- No blocking operations on main thread
- Proper async/await usage (no Promise.then chains)

---

## References

**Technical Documents:**
- [TRD Section 5: Storage Schema](../../.github/docs/TRD.md#5-storage-schema)
- [TRD Section 6: Message Passing](../../.github/docs/TRD.md#6-message-passing-protocol)
- [PRD Section 5: MVP Features](../../.github/docs/PRD.md#5-mvp-feature-set-v10)

**Chrome APIs:**
- [chrome.storage.local API](https://developer.chrome.com/docs/extensions/reference/storage/)
- [crypto.randomUUID()](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)

**Prior Phase Context:**
- [Phase 2 Verification](../02-board-context-detection/02-VERIFICATION.md) - Board context extraction working
- [Phase 2 Plan 02-02](../02-board-context-detection/02-02-PLAN.md) - Message passing patterns

---

**End of Planning Summary**
