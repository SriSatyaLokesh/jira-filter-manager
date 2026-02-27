# Privacy Policy for Jira Filter Manager

**Effective Date:** February 27, 2026  
**Last Updated:** February 27, 2026

## Overview

Jira Filter Manager ("the Extension") is committed to protecting your privacy. This Privacy Policy explains how we handle your information when you use our Chrome extension.

## Information Collection

### What We Collect

**The Extension collects and stores the following data LOCALLY on your device only:**

1. **Filter Configurations**
   - Filter names (user-provided text)
   - Filter icons (emoji selections)
   - Jira board URLs (the base URL and query parameters)
   - Timestamps (when filters were created and last used)
   - Board IDs (extracted from Jira URLs)

### What We DO NOT Collect

We do NOT collect, transmit, or store:
- ❌ Personal identification information
- ❌ Jira account credentials
- ❌ Jira issue content or comments
- ❌ User browsing history
- ❌ Cookies or session data
- ❌ IP addresses
- ❌ Analytics or usage statistics
- ❌ Any data outside of what you explicitly save as filters

## How We Use Information

### Local Storage Only

All data is stored exclusively in `chrome.storage.local`:
- Data never leaves your browser
- No external servers or databases
- No third-party services
- No network requests (zero external API calls)

### Data Usage

Your saved filter configurations are used solely to:
1. Display your saved filters in the extension popup
2. Navigate to saved filter URLs when you click to apply a filter
3. Track when filters were last used (lastUsedAt timestamp)

## Data Storage Location

- **Storage Type:** Chrome's local storage API (`chrome.storage.local`)
- **Storage Limit:** 5MB quota (effectively unlimited for text-based filter data)
- **Storage Scope:** Limited to your Chrome profile on your device
- **Sync:** Data is NOT synced across devices (we use `local` not `sync` storage)

## Data Sharing

**We do NOT share your data with anyone.** Period.

There are no exceptions because:
- We don't collect your data
- We have no servers to store data
- We have no analytics services
- We have no third-party integrations

## Permissions Explained

The Extension requests the following permissions:

### 1. `storage` Permission
**Purpose:** Save your filter configurations locally in your browser  
**Data Access:** Only data you explicitly save through the extension interface  
**Justification:** Required to persist your saved filters between browser sessions

### 2. `activeTab` Permission
**Purpose:** Read the URL of the currently active tab when you open the extension popup  
**Data Access:** Only the URL, and only when the popup is opened  
**Justification:** Required to detect which Jira board you're on and show relevant filters

### 3. `host_permissions` for `https://*.atlassian.net/*`
**Purpose:** Inject content script to extract board context from Jira page URLs  
**Data Access:** Reads `window.location.href` to extract board ID and query parameters  
**Justification:** Required to capture current filter state from Jira board URLs  
**Scope:** Only runs on Atlassian domains (*.atlassian.net)

## Data Security

### Security Measures

1. **No Network Transmission:** Data never leaves your device
2. **Browser Security:** Protected by Chrome's extension sandbox
3. **No External Dependencies:** Zero third-party libraries or services
4. **Input Validation:** Filter names limited to 40 characters, sanitized for XSS
5. **Content Security Policy:** Enforces strict script execution rules

### XSS Protection

User-provided filter names are rendered using `textContent` (not `innerHTML`) to prevent cross-site scripting attacks.

## Data Retention

### How Long We Keep Data

- **Forever (until you delete it):** Saved filters remain in storage until you manually delete them
- **Uninstall:** All data is automatically removed when you uninstall the extension

### How to Delete Your Data

**Option 1: Delete Individual Filters**
1. Open the extension popup
2. Click the delete button (trash icon) on any filter
3. Filter is permanently removed from storage

**Option 2: Clear All Data**
1. Open Chrome Developer Tools
2. Navigate to Application → Storage → Local Storage → Extension
3. Click "Clear" or manually delete items

**Option 3: Uninstall Extension**
- Right-click extension icon → "Remove from Chrome"
- All data is automatically cleared

## Children's Privacy

The Extension does not knowingly collect information from anyone under 13 years of age. The Extension is intended for use by employees and contractors of organizations using Jira Cloud.

## Third-Party Services

**We use ZERO third-party services.**

No analytics, no crash reporting, no CDN, no external fonts, no tracking pixels—nothing.

## Changes to This Privacy Policy

We may update this Privacy Policy from time to time. Changes will be posted:
- In the extension's Chrome Web Store listing
- At [YOUR_GITHUB_REPO_URL]/privacy-policy.md (if applicable)

Continued use of the Extension after changes constitutes acceptance of the updated Privacy Policy.

## Open Source

The Extension is open source. You can audit the code yourself:
- **Source Code:** [YOUR_GITHUB_REPO_URL]
- **License:** [YOUR_LICENSE]

## Contact Us

If you have questions about this Privacy Policy or the Extension's data practices:

**Email:** [YOUR_SUPPORT_EMAIL]  
**GitHub Issues:** [YOUR_GITHUB_REPO_URL]/issues  
**Chrome Web Store:** [EXTENSION_STORE_URL]

## Your Rights

Under various privacy laws (GDPR, CCPA, etc.), you have the right to:
- ✅ Access your data (inspect chrome.storage.local via DevTools)
- ✅ Delete your data (delete filters or uninstall extension)
- ✅ Export your data (available in future versions)
- ✅ Know what data we collect (documented above)

**Note:** Since all data is stored locally on your device and we have no servers, you have complete control over your data at all times.

## Data Breach Notification

Since we don't collect or store data on servers, there is no risk of a data breach affecting your information. Your data exists only on your device.

## Compliance

### GDPR Compliance (EU)
- ✅ No personal data processing
- ✅ No data transfers outside EU
- ✅ User has full control over data
- ✅ Right to deletion (uninstall)
- ✅ Transparent data practices

### CCPA Compliance (California)
- ✅ No personal information sold
- ✅ No personal information shared
- ✅ User can delete all data
- ✅ No behavioral tracking

### Schrems II Compliance
- ✅ No international data transfers (data stays local)

## Technical Architecture

For transparency, here's how data flows:

```
User saves filter
    ↓
Data stored in chrome.storage.local (on user's device)
    ↓
User retrieves filters
    ↓
Data read from chrome.storage.local
    ↓
User applies filter
    ↓
Browser navigates to stored URL (standard browser behavior)
    ↓
No data sent to any external server ✅
```

## Summary (TL;DR)

- 🔒 All data stored locally on your device
- 🚫 Zero external network requests
- 🛡️ No tracking, analytics, or telemetry
- 🗑️ Delete data anytime (or uninstall)
- 👀 Open source code available for audit
- ✅ Full GDPR and CCPA compliance

---

**By using Jira Filter Manager, you acknowledge that you have read and understood this Privacy Policy.**

---

**Questions?** Contact us at [YOUR_SUPPORT_EMAIL]

**Source Code:** [YOUR_GITHUB_REPO_URL]

**Last Updated:** February 27, 2026
