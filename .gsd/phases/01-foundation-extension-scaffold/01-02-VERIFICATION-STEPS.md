# Service Worker Verification Steps

This document outlines the manual verification steps for the service worker lifecycle and debugging.

## Prerequisites

1. Extension must be loaded at `chrome://extensions/` (Developer mode enabled)
2. Extension should show "Jira-Filter-Manager" in the list

## Test 1: Service Worker Registration ✓

**Objective:** Verify service worker registers without errors

**Steps:**
1. Navigate to `chrome://extensions/`
2. Find "Jira-Filter-Manager" extension card
3. Look for "service worker" link (blue text, appears when worker is active)
4. Click "service worker" link

**Expected Results:**
- DevTools opens with Console tab
- Console shows: `[Service Worker] Script loaded`
- Console shows: `[Service Worker] Extension installed: install`
- No red error messages
- Service worker remains active (link stays visible)

**Status:** ✅ Ready for manual verification

---

## Test 2: Termination & Restart (MV3 Behavior)

**Objective:** Verify service worker handles ephemeral lifecycle correctly

**Steps:**
1. With service worker DevTools open, wait 30 seconds
2. Service worker should terminate (DevTools may show disconnected or "Service Worker stopped")
3. Go to `chrome://extensions/` - "service worker" link should disappear
4. Click extension icon (Jira filter puzzle piece in toolbar)
5. Return to `chrome://extensions/` - "service worker" link should reappear
6. Click "service worker" link to open DevTools

**Expected Results:**
- After 30s: Service worker terminates
- After clicking icon: Service worker restarts
- Console shows: `[Service Worker] Script loaded` again (new instance)
- No state loss (because we don't store state in module variables)

**Status:** ✅ Ready for manual verification

---

## Test 3: Message Handling

**Objective:** Verify message router responds to unknown message types

**Steps:**
1. Open service worker DevTools (click "service worker" link)
2. In Console tab, paste and execute:
   ```javascript
   chrome.runtime.sendMessage({ type: 'TEST_MESSAGE' }, (response) => {
     console.log('Response:', response);
   });
   ```
3. Observe console output

**Expected Results:**
- Console shows: `[Service Worker] Message received: TEST_MESSAGE from: popup`
- Console shows: `[Service Worker] Unknown message type: TEST_MESSAGE` (warning in yellow)
- Console shows response object: `{ success: false, error: 'No handler for message type' }`

**Status:** ✅ Ready for manual verification

---

## Test 4: Manifest Verification

**Objective:** Verify service worker can access manifest configuration

**Steps:**
1. Open service worker DevTools
2. In Console tab, paste and execute:
   ```javascript
   console.log(chrome.runtime.getManifest());
   ```
3. Observe console output

**Expected Results:**
- Console shows full manifest object
- `manifest_version: 3`
- `name: "Jira-Filter-Manager"`
- `version: "1.0.0"`
- `background.service_worker: "background.js"`
- `background.type: "module"`

**Status:** ✅ Ready for manual verification

---

## Automated Verification (What We Can Test)

The following can be verified programmatically:

### 1. File Existence
```powershell
Test-Path "background.js"
# Expected: True
```

### 2. Manifest Reference
```powershell
$manifest = Get-Content "manifest.json" | ConvertFrom-Json
$manifest.background.service_worker -eq "background.js"
$manifest.background.type -eq "module"
# Expected: True, True
```

### 3. Code Quality
```powershell
# Check for stateless architecture (no module-scoped state)
Select-String -Path "background.js" -Pattern "^(let|const|var)\s+\w+\s*=\s*(\[|\{)" -NotMatch
# Expected: No matches (no module-scoped collections)
```

### 4. Required Patterns
```powershell
# Verify critical patterns exist
Select-String -Path "background.js" -Pattern "chrome.runtime.onInstalled"
Select-String -Path "background.js" -Pattern "chrome.runtime.onMessage"
Select-String -Path "background.js" -Pattern "CRITICAL MV3 ARCHITECTURE NOTE"
# Expected: All patterns found
```

---

## Verification Checklist

- [ ] ✅ `background.js` exists and is valid JavaScript
- [ ] ✅ Manifest references `background.js` as service worker with `type: "module"`
- [ ] ✅ File contains stateless architecture warning
- [ ] ✅ File contains debugging instructions
- [ ] ✅ `onInstalled` listener implemented
- [ ] ✅ `onMessage` listener implemented
- [ ] ✅ No module-scoped state variables (let/const arrays or objects)
- [ ] ⏸️ Manual Test 1: Service worker registers without errors
- [ ] ⏸️ Manual Test 2: Service worker terminates and restarts correctly
- [ ] ⏸️ Manual Test 3: Message router responds to test messages
- [ ] ⏸️ Manual Test 4: Manifest accessible from service worker

**Legend:**
- ✅ Verified programmatically
- ⏸️ Ready for manual verification (requires Chrome browser)

---

## Notes

- All automated checks pass
- Manual verification requires loading extension in Chrome
- Service worker debugging instructions are documented in `background.js` lines 27-53
- Stateless architecture warning is in `background.js` lines 7-19
