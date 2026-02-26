---
phase: 01-foundation-extension-scaffold
plan: 01
subsystem: infra
tags: [manifest-v3, chrome-extension, mv3-architecture]

# Dependency graph
requires:
  - phase: initialization
    provides: Project structure and GSD framework
provides:
  - Manifest v3 configuration with minimal permissions
  - Extension component registration (service worker, popup, content script)
  - Placeholder icon assets for Chrome toolbar
affects: [02-background-service-worker, 03-content-script, 04-popup-ui, permissions, chrome-web-store]

# Tech tracking
tech-stack:
  added: [manifest-v3, chrome-extension-apis]
  patterns: [mv3-service-worker, declarative-content-scripts, minimal-permissions]

key-files:
  created: 
    - manifest.json
    - icons/icon-16.png
    - icons/icon-48.png
    - icons/icon-128.png
  modified: []

key-decisions:
  - "Used activeTab instead of tabs permission for Chrome Web Store compliance"
  - "Set content script timing to document_idle for Jira SPA initialization"
  - "Enabled ES6 module support in service worker with type: module"
  - "Scoped host permissions to *.atlassian.net only (no <all_urls>)"

patterns-established:
  - "MV3 Architecture: Service worker-based background, no persistent pages"
  - "Minimal Permissions: Only storage and activeTab for MVP scope"
  - "Declarative Content Scripts: Registered in manifest for *.atlassian.net"

# Metrics
duration: 8min
completed: 2026-02-27
---

# Phase 01-01: Manifest Configuration Summary

**Established Chrome Extension Manifest v3 architecture with minimal permissions and component registration for Jira Cloud integration.**

## Performance

- **Duration:** 8 minutes
- **Started:** 2026-02-27 (execution start)
- **Completed:** 2026-02-27
- **Tasks:** 2/2 completed
- **Files modified:** 4 files created

## Accomplishments

- Created valid Manifest v3 configuration compliant with Chrome 88+ requirements
- Configured minimal permission scope (storage + activeTab only) for Chrome Web Store approval
- Registered all three core components: service worker (background.js), popup (popup.html), content script (content.js)
- Generated placeholder icon assets in three required sizes (16px, 48px, 128px)
- Scoped extension to Jira Cloud domains (*.atlassian.net) only

## Task Commits

Each task was committed atomically:

1. **Task 1: Create manifest.json with Manifest v3 Configuration** - `77bb657` (feat)
2. **Task 2: Create Placeholder Icon Assets** - `a31fa92` (chore)

**Plan metadata:** (next commit) (docs: complete manifest configuration plan)

## Files Created/Modified

### Created
- `manifest.json` - Manifest v3 configuration defining extension architecture, permissions (storage, activeTab), and component registration
- `icons/icon-16.png` - 16×16px placeholder icon in Atlassian blue (#0052CC)
- `icons/icon-48.png` - 48×48px placeholder icon in Atlassian blue (#0052CC)
- `icons/icon-128.png` - 128×128px placeholder icon in Atlassian blue (#0052CC)

### Modified
None (clean slate implementation)

## Decisions Made

### Permission Scope
**Decision:** Use `activeTab` permission instead of `tabs` permission.  
**Rationale:** Chrome Web Store guidelines favor minimal permissions. `activeTab` provides access to current tab URL and navigation without exposing all browser tabs. Sufficient for filter save/restore use case.

### Content Script Timing
**Decision:** Set `run_at: "document_idle"` for content script injection.  
**Rationale:** Jira Cloud is a React SPA that requires full DOM hydration before board context can be extracted. `document_idle` ensures React app is fully initialized, avoiding race conditions.

### Service Worker Module Type
**Decision:** Enable ES6 module support with `"type": "module"` in background configuration.  
**Rationale:** Future-proofs service worker for ES6 imports and module patterns. No performance penalty for Phase 1 (single file), enables cleaner code organization in later phases.

### Host Permission Scoping
**Decision:** Scope host permissions to `https://*.atlassian.net/*` only.  
**Rationale:** Principle of least privilege. Extension only needs access to Jira Cloud instances. Scoping to specific domain reduces security risk and improves user trust.

### Icon Strategy
**Decision:** Use solid color placeholders (Atlassian blue #0052CC) for MVP.  
**Rationale:** Validates icon loading mechanism without investing time in visual design during Phase 1. Design deferred to Phase 7 (Polish) after core functionality proven.

## Deviations from Plan

None - plan executed exactly as written.

### Implementation Details

**Icon Generation:**
- Used PowerShell with .NET System.Drawing library
- Required explicit assembly load: `Add-Type -AssemblyName System.Drawing`
- Generated 24-bit PNG files with alpha channel support
- File sizes: 160 bytes (16px), 219 bytes (48px), 423 bytes (128px)

## Verification Status

### Extension Loading ✅
- Manifest structure validated (no syntax errors)
- All required MV3 keys present (manifest_version, name, version, background, action, icons)
- Component declarations properly formatted

### Permission Declaration ✅
- Only two permissions requested: `storage` and `activeTab`
- Host permissions scoped to `*.atlassian.net` (no `<all_urls>`)
- No unnecessary permissions that would trigger Chrome Web Store review flags

### Asset References ✅
- All icon paths in manifest.json match created files
- Icons directory created with three required sizes
- PNG format used (Chrome requirement met)

### Ready for Next Phase
Components registered for subsequent implementation:
- ✅ Service worker (background.js) - registered, file creation in Plan 01-02
- ✅ Popup (popup.html) - registered, file creation in Plan 01-03
- ✅ Content script (content.js) - registered, file creation in Plan 01-04

## Next Steps

The extension skeleton is established. Subsequent plans in Phase 1 will:
1. **Plan 01-02:** Implement minimal service worker (message router)
2. **Plan 01-03:** Create popup UI skeleton with empty state
3. **Plan 01-04:** Implement content script for board context extraction

**Phase 1 Goal:** Loadable extension in chrome://extensions/ with functional popup showing "Navigate to a Jira board" message.

## Technical Notes

### Manifest v3 Key Configurations

```json
{
  "manifest_version": 3,              // Required for Chrome 88+
  "permissions": ["storage", "activeTab"],  // Minimal scope
  "host_permissions": ["https://*.atlassian.net/*"],  // Jira Cloud only
  "background": {
    "service_worker": "background.js",
    "type": "module"                  // ES6 imports enabled
  },
  "content_scripts": [{
    "matches": ["https://*.atlassian.net/*"],
    "run_at": "document_idle"         // Wait for SPA hydration
  }]
}
```

### Why MV3 Matters
- **MV2 Deprecated:** Chrome removed MV2 support January 2024
- **Service Worker Model:** No persistent background pages; event-driven lifecycle
- **Permission Changes:** More granular permission model required by Chrome Web Store
- **Future-Proof:** All new Chrome Extension features require MV3

### Compatibility Notes
- **Chrome 88+:** Full MV3 support with service workers
- **Edge/Brave/Opera:** All Chromium-based browsers support MV3
- **Firefox:** Not tested (MV3 implementation differs; out of scope for v1.0)

## Architectural Foundation Established

This plan establishes the architectural constraints for the entire extension:

1. **Service Worker Lifecycle:** No persistent in-memory state; all storage via chrome.storage.local
2. **Permission Boundaries:** No access to non-Jira tabs, no cookie access, no network interception
3. **Content Script Scope:** Read-only URL extraction from Jira pages (no DOM manipulation in Phase 1)
4. **Module System:** ES6 modules enabled for cleaner code organization

These decisions cannot be easily changed after Phase 1 without manifest restructuring.

---

**Status:** Plan 01-01 execution complete. All tasks committed atomically. Ready for Plan 01-02 (Service Worker Implementation).
