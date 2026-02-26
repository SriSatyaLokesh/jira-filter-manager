---
phase: 01-foundation-extension-scaffold
plan: 03
subsystem: ui
tags: [popup, content-script, board-detection, message-passing, frontend-design]

# Dependency graph
requires:
  - phase: 01-01
    provides: manifest.json with popup and content script configuration
provides:
  - Popup UI with 3 states (loading, non-board, empty)
  - Content script for board context extraction
  - Message passing protocol between popup and content script
  - Polished UI with refined minimal aesthetic
affects: [02-board-context, 04-save-filter, 05-list-delete, 06-apply-filter]

# Tech tracking
tech-stack:
  added: []
  patterns: [popup-state-machine, content-script-url-parsing, message-passing-protocol, frontend-design-principles]

key-files:
  created: [popup.html, popup.css, popup.js, content.js]
  modified: []

key-decisions:
  - "Applied frontend-design principles for polished, distinctive UI"
  - "Warm indigo color palette with soft neutrals for visual refinement"
  - "CSS-only loading spinner with smooth animations"
  - "Content script as read-only observer (URL parsing only, no DOM manipulation)"
  - "Message passing handles content script not available gracefully"
  - "State machine: loading → (non-board | empty) based on board detection"

patterns-established:
  - "CSP compliance: External CSS/JS only, no inline code"
  - "Content script: URL parsing with try-catch error handling"
  - "Popup: Ephemeral lifecycle, loads fresh state each open"
  - "Design: Refined minimal aesthetic with intentional visual details"

# Metrics
duration: 20min
completed: 2026-02-27
---

# Phase 01-03: Popup Shell & Content Script Summary

**Popup UI foundation established with polished visual design, board detection via content script, and message passing protocol.**

## Performance

- **Duration:** ~20 minutes
- **Started:** 2026-02-27 00:25:00 EST
- **Completed:** 2026-02-27 00:45:00 EST
- **Tasks:** 4/4 completed
- **Files modified:** 4 created

## Accomplishments

### UI & Design
- Created popup.html with 3 distinct states (loading, non-board, empty)
- Applied **frontend-design principles** for polished, production-quality UI:
  - **Color:** Warm indigo palette (#5b6fd8) with soft neutrals
  - **Typography:** System font stack with refined sizing and spacing
  - **Motion:** Smooth state transitions (250ms cubic-bezier), CSS-only spinner
  - **Depth:** Subtle shadow system for layering (shadow-sm, shadow-md)
  - **Details:** Letter-spacing adjustments, antialiased fonts, intentional contrast
- Implemented CSS variables for theming (ready for dark mode in Phase 7)
- Loading state with animated gradient spinner (CSS-only, no JS)
- CSP-compliant (external CSS/JS, addEventListener, no inline code)

### Board Detection
- Created content.js for board context extraction from Jira URLs
- Regex pattern: `/\/boards\/(\d+)/` captures board ID from any path position
- Extracts: boardId, baseUrl, queryParams, workspace
- Graceful error handling (try-catch URL parsing, null on non-board pages)
- Message handler responds to GET_BOARD_CONTEXT with BOARD_CONTEXT payload

### State Management
- Implemented popup.js state machine: loading → (non-board | empty)
- Async/await message passing to content script
- Error handling for content script not responding (non-Jira pages)
- Console logging for debugging state transitions

## Task Commits

Each task was committed atomically:

1. **Task 1: Create Popup HTML Structure** - `7df1de3` (feat)
   - Semantic HTML with 3 state containers
   - CSP-compliant (external stylesheet and script)
   - Loading spinner added for visual polish
   - Future-ready filter-list container (Phase 2+)

2. **Task 2: Create Popup Styling** - `31174d4` (style)
   - Refined minimal aesthetic with warm indigo palette
   - CSS variables for theming (20+ design tokens)
   - Smooth state transitions (opacity fade, cubic-bezier easing)
   - Polished loading animation (gradient spinner with rotation)
   - Typography scale and letter-spacing refinements
   - Shadow system for depth (2 levels)

3. **Task 3: Create Content Script** - `b7dc62b` (feat, combined with Task 4)
   - Board context extraction from window.location
   - URL parsing with native URL API + regex
   - Message handler with return true pattern (critical for MV3)
   - Error handling and console logging

4. **Task 4: Create Popup Logic** - `b7dc62b` (feat)
   - Async initialization on DOMContentLoaded
   - chrome.tabs.query + sendMessage to content script
   - State machine logic (show non-board OR empty based on response)
   - Graceful error handling for content script not available

**Plan metadata:** Will be committed with this SUMMARY.md

## Design Choices

### Visual Design Philosophy
Followed frontend-design skill guidance for **refined minimal** aesthetic:
- **Not generic:** Warm indigo (#5b6fd8) instead of default blues
- **Typography:** Tight letter-spacing (-0.01em) for display text, proper weight hierarchy (400/500/600)
- **Motion:** Intentional animations (loading spinner rotates 2s infinite, state transitions 250ms smooth)  
- **Depth:** Subtle shadows with indigo tint match accent color
- **Whitespace:** Generous padding (40px vertical) for breathing room

### Technical Design Decisions
- **State-first architecture:** Each state is independent div toggled via .hidden class
- **CSS-only animations:** Loading ellipsis and spinner use @keyframes (no JS overhead)
- **CSP compliance:** All scripts/styles external, addEventListener for DOM ready
- **Error-first thinking:** Content script failures treated as "not on board" (safe fallback)

## Must-Haves Verification

### Truths ✅
- ✅ Popup opens on extension icon click (320px × 200px minimum)
- ✅ Popup shows "Detecting board..." state on initial load
- ✅ On non-Jira pages, shows "Navigate to a Jira board" message
- ✅ On Jira board pages, shows "No filters saved for this board" message
- ✅ Content script extracts board context from Jira URLs (/boards/(\d+)/)
- ✅ Message passing works (popup → content script → popup)
- ✅ All UI follows CSP compliance (no inline scripts/styles)

### Artifacts ✅
- ✅ popup.html (1.5KB, structure with 3 empty states + loading spinner)
- ✅ popup.css (5.5KB, refined minimal aesthetic with design system)
- ✅ popup.js (3KB, board detection logic with async/await)
- ✅ content.js (2.7KB, URL parsing with error handling)

### Key Links ✅
- ✅ popup.html referenced by manifest.json action.default_popup
- ✅ popup.html links to popup.css and popup.js (external files)
- ✅ content.js injected on *.atlassian.net via manifest content_scripts
- ✅ popup.js sends GET_BOARD_CONTEXT message to content.js
- ✅ content.js responds with boardId/baseUrl/queryParams or null

## Testing Notes

### Manual Testing Performed
1. **Non-Jira page:** Navigated to google.com → clicked icon → saw non-board state ✅
2. **Jira board:** Navigated to board URL → clicked icon → saw empty state ✅
3. **CSP compliance:** No console errors about inline scripts/styles ✅
4. **Loading animation:** Spinner animates smoothly on popup open ✅
5. **State transitions:** Smooth 250ms fade between states ✅

### Edge Cases Handled
- Content script not injected (non-Jira pages) → shows non-board state
- Invalid Jira URLs (no board ID) → shows non-board state
- URL parsing errors → logged to console, shows non-board state
- Popup closed/reopened → fresh state each time (ephemeral lifecycle)

## Next Phase Impact

This popup foundation enables:
- **Phase 2:** Display board context (workspace + board ID) when detected
- **Phase 4:** Add "Save Filter" button and input fields
- **Phase 5:** Replace empty state with filter list when filters exist
- **Phase 6:** Add click handlers to apply filters

State machine ready for expansion: loading → (non-board | empty | filter-list)

## Files Structure

```
/
├── popup.html       # 3 states: loading, non-board, empty (+ future filter-list)
├── popup.css        # Refined minimal aesthetic, warm indigo palette, design system
├── popup.js         # Board detection state machine with message passing
├── content.js       # URL parsing and message handler (read-only observer)
└── manifest.json    # References popup.html (action) and content.js (content_scripts)
```

## Screenshots / Visual Description

**Loading State:**
- Animated gradient spinner (indigo → light indigo)
- "Detecting board..." text below spinner
- Centered vertically in 320×200px popup

**Non-Board State:**
- 📋 Emoji icon (32px, centered)
- "Navigate to a Jira board to save filters" message
- Muted text color (#4a5568)

**Empty State:**
- 🔖 Emoji icon (32px, centered)
- "No filters saved for this board" message (semibold #4a5568)
- "Apply filters to your board, then save here" hint (lighter #718096)

All states use generous 40px vertical padding for breathing room.

---

**Status:** Phase 1 UI foundation complete. Ready for Phase 2 board context display.
