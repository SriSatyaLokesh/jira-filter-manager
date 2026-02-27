# Chrome Web Store Listing Content

Use this content when filling out your store listing in the Chrome Web Store Developer Dashboard.

---

## Extension Name
```
Jira Filter Manager
```

---

## Summary (132 characters max)
```
Save and restore Jira board filter states instantly. One-click filter management for *.atlassian.net boards.
```

**Character count: 123/132** ✅

---

## Detailed Description

Copy and paste this into the "Detailed Description" field:

```
JIRA FILTER MANAGER

Eliminate the cognitive tax of reconstructing Jira board filters. Save your filter combinations and restore them with a single click.

🎯 KEY FEATURES

• Save unlimited filter combinations per board
• One-click filter restoration  
• Board-specific filter isolation
• Visual emoji icons for quick identification
• Zero external dependencies
• No data leaves your browser

💡 HOW IT WORKS

1. Navigate to your Jira board with desired filters applied
2. Click the extension icon
3. Give your filter a name and emoji
4. Click Save

Your filter is now saved! Return anytime and click to reapply instantly.

🔒 PRIVACY & SECURITY

• 100% local storage (chrome.storage.local)
• No external API calls
• No analytics or tracking
• Open source code available for audit
• Works entirely within your browser

✨ PERFECT FOR

• Agile teams managing multiple sprints
• QA engineers tracking bug queues
• Product managers filtering by epic
• Developers switching between priorities
• Anyone who frequently changes Jira filters

📊 TECHNICAL DETAILS

• Zero network requests
• Works with Jira Cloud (*.atlassian.net)
• Manifest V3 compliant
• No framework dependencies
• Fast and lightweight

🛠️ REQUIREMENTS

• Chrome 88+ (or Edge, Brave, Opera)
• Active Jira Cloud account
• Board access (*.atlassian.net)

📝 PERMISSIONS EXPLAINED

storage: Save your filter configurations locally  
activeTab: Access current tab URL to detect board context  
host_permissions (*.atlassian.net): Inject content script on Jira pages only

NO cookies, NO history access, NO cross-site tracking.

📧 SUPPORT & SOURCE CODE

Report issues: [YOUR_EMAIL]
View source: [YOUR_GITHUB_URL]
```

---

## Category
```
Productivity
```

---

## Language
```
English (United States)
```

---

## Official URL (Optional)
```
[YOUR_GITHUB_REPO_URL]
```
Example: `https://github.com/yourusername/jira-filter-manager`

---

## Support URL/Email
```
[YOUR_EMAIL or YOUR_GITHUB_ISSUES_URL]
```
Example: `support@yourdomain.com` or `https://github.com/yourusername/jira-filter-manager/issues`

---

## Privacy Policy URL (REQUIRED!)
```
[YOUR_PRIVACY_POLICY_URL]
```

Options:
1. Host on GitHub Pages: `https://yourusername.github.io/jira-filter-manager/privacy-policy.html`
2. Host on your website: `https://yourdomain.com/jira-filter-manager-privacy`
3. Raw GitHub: `https://raw.githubusercontent.com/yourusername/jira-filter-manager/main/PRIVACY_POLICY.md`

**Note:** GitHub raw markdown won't render nicely. Consider converting to HTML or hosting on GitHub Pages.

---

## Permission Justifications

When asked to justify permissions, use these explanations:

### Storage Permission
```
Required to save user-defined filter configurations locally in chrome.storage.local. 
No data is sent to external servers. All data remains on the user's device within 
their Chrome profile. Users can delete this data at any time by uninstalling the 
extension or manually deleting filters through the extension UI.
```

### activeTab Permission
```
Required to read the current tab's URL to detect which Jira board the user is 
currently viewing. Only accessed when the extension popup is opened by the user. 
Does not access tab content, history, or browsing data. Used solely to match 
saved filters to the correct Jira board.
```

### host_permissions (https://*.atlassian.net/*)
```
Required to inject a content script on Jira Cloud pages to extract board context 
(board ID and current filter state) from the page URL. The content script only 
reads window.location.href and does not access, modify, or collect any other page 
content, user data, or Jira issue information. Only runs on Atlassian domains. 
No data is transmitted outside the user's browser.
```

---

## Single Purpose Statement

If asked about the extension's single purpose:

```
This extension's single purpose is to save and restore Jira board filter states. 
It allows users to save URL-encoded filter configurations from Jira Cloud boards 
and quickly restore them with one click, eliminating the need to manually 
reconstruct complex filter combinations.
```

---

## Distribution Settings

### Visibility
- **Recommended:** Public (anyone can install)
- Alternative: Unlisted (only people with the link can install)

### Pricing
- **Free** (no in-app purchases)

### Regions
- **All regions** (unless you have legal restrictions)

---

## Tags/Keywords (Internal - helps with search)

Google may ask for keywords internally (not shown publicly):
```
jira, atlassian, filters, productivity, boards, agile, scrum, kanban, sprint, 
project management, workflow, organization
```

---

## Version Information

### Version Number (in manifest.json)
```
1.0.0
```

### Version Release Notes (for initial version)
```
Initial release - v1.0.0

Features:
• Save unlimited filter combinations per Jira board
• One-click filter restoration
• Board-specific filter isolation
• Visual emoji icons for easy identification
• Fast and lightweight (zero dependencies)
• 100% local storage (no external servers)
• Comprehensive error handling
• Keyboard shortcuts support

Compatibility:
• Chrome 88+
• Edge (Chromium)
• Brave
• Opera
• Any Chromium-based browser

Privacy:
• No data collection
• No external network requests
• No analytics or tracking
• All data stored locally in chrome.storage.local
```

---

## Developer Information

Fill in your developer information:

### Developer Name
```
[Your Name or Company Name]
```

### Developer Email (REQUIRED)
```
[your.email@domain.com]
```

### Developer Website (Optional)
```
[https://yourwebsite.com]
```

---

## Promotional Images Specifications

### 1. Small Promotional Tile
- **Size:** 440 x 280 pixels
- **Format:** PNG or JPEG
- **Required:** ✅ Yes
- **Content:** Extension icon + name, clean background

### 2. Large Promotional Tile (Marquee)
- **Size:** 1400 x 560 pixels
- **Format:** PNG or JPEG
- **Required:** ✅ Yes (for featured placement)
- **Content:** Extension showcase with key features

### 3. Screenshots
- **Size:** 1280 x 800 pixels (or 640 x 400)
- **Format:** PNG or JPEG
- **Required:** ✅ At least 1, maximum 5
- **Recommended:** 3-5 screenshots showing key features

**Screenshot Ideas:**
1. Empty state (first-time user)
2. Saving a filter (form filled out)
3. Filter list with multiple saved filters
4. Applying a filter (before/after if possible)
5. Multi-board isolation (optional)

---

## Localization (Future Enhancement)

Currently English only. Future versions could add:
- Spanish (es)
- French (fr)
- German (de)
- Portuguese (pt_BR)
- Japanese (ja)

---

## Store Badge for Your README

After publishing, add this badge to your README.md:

### Markdown
```markdown
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/YOUR_EXTENSION_ID.svg)](https://chrome.google.com/webstore/detail/YOUR_EXTENSION_ID)
[![Chrome Web Store Users](https://img.shields.io/chrome-web-store/users/YOUR_EXTENSION_ID.svg)](https://chrome.google.com/webstore/detail/YOUR_EXTENSION_ID)
[![Chrome Web Store Rating](https://img.shields.io/chrome-web-store/rating/YOUR_EXTENSION_ID.svg)](https://chrome.google.com/webstore/detail/YOUR_EXTENSION_ID)
```

### HTML Button
```html
<a href="https://chrome.google.com/webstore/detail/YOUR_EXTENSION_ID" target="_blank">
  <img src="https://storage.googleapis.com/web-dev-uploads/image/WlD8wC6g8khYWPJUsQceQkhXSlv1/iNEddTyWiMfLSwFD6qGq.png" 
       alt="Available in the Chrome Web Store" 
       height="58">
</a>
```

---

## Pre-Submission Checklist

Before clicking "Submit for Review":

- [ ] Extension name is clear and descriptive
- [ ] Summary is under 132 characters
- [ ] Detailed description is comprehensive and accurate
- [ ] Category is set to "Productivity"
- [ ] All required images uploaded (small tile, marquee, screenshots)
- [ ] Screenshots are high quality (1280x800 or 640x400)
- [ ] Privacy policy URL is live and accessible
- [ ] Support email or URL is provided
- [ ] Permissions are justified clearly
- [ ] manifest.json version is 1.0.0
- [ ] Package .zip contains only necessary files
- [ ] Extension tested in fresh Chrome profile
- [ ] All links in description work
- [ ] Pricing is set to "Free"
- [ ] Distribution visibility selected (Public/Unlisted)

---

## After Publication

1. **Get your Extension ID** from the Developer Dashboard
2. **Update README.md** with store badge
3. **Share the direct link**: `https://chrome.google.com/webstore/detail/YOUR_EXTENSION_ID`
4. **Monitor reviews** and respond promptly
5. **Plan updates** based on user feedback

---

## Questions?

Refer to PUBLISHING_GUIDE.md for detailed step-by-step instructions.
