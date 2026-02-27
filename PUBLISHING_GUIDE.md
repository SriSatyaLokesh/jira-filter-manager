# Chrome Web Store Publishing Guide

## 📋 Pre-Publication Checklist

### ✅ You Already Have:
- [x] manifest.json (v3, properly configured)
- [x] Extension icons (16px, 48px, 128px)
- [x] Core functionality complete and tested
- [x] Version 1.0.0 ready

### 🎯 What You Need to Create:

#### 1. Store Listing Assets (Required)
- [ ] 1280x800px promotional image (marquee/feature graphic)
- [ ] 440x280px small promotional tile
- [ ] 5 screenshots (minimum 1, maximum 5) - 1280x800px or 640x400px
- [ ] Detailed description (up to 132 characters for summary)
- [ ] Full description

#### 2. Privacy Policy (Required)
- [ ] Privacy policy URL (hosted publicly)
- Required because your extension uses `storage` and `host_permissions`

#### 3. Legal & Support
- [ ] Support email or website URL
- [ ] Optional: Terms of Service

---

## 🚀 Step-by-Step Publishing Process

### Step 1: Create Chrome Web Store Developer Account

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Sign in with your Google account
3. **Pay the one-time $5 registration fee**
4. Accept the Developer Agreement

### Step 2: Prepare Store Listing Content

#### A. Write Your Store Listing

**Summary** (max 132 chars):
```
Save and restore Jira board filter states instantly. One-click filter management for *.atlassian.net boards.
```

**Detailed Description** (see below for full version):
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

Your filter is now saved! Return anytime and click to reapply.

🔒 PRIVACY & SECURITY
• 100% local storage (chrome.storage.local)
• No external API calls
• No analytics or tracking
• Open source code available
• Works entirely within your browser

✨ PERFECT FOR
• Agile teams managing multiple sprints
• QA engineers tracking bug queues
• Product managers filtering by epic
• Developers switching between priorities
• Anyone who frequently changes Jira filters

📊 TECHNICAL DETAILS
• Zero network requests
• < 5MB storage quota (effectively unlimited)
• Works with Jira Cloud (*.atlassian.net)
• Manifest V3 compliant
• No framework dependencies (vanilla JS)

🎨 UI FEATURES
• Empty state guidance for first-time users
• Error handling with clear messaging
• Keyboard shortcuts support
• Responsive design
• Accessible (ARIA labels)

🛠️ REQUIREMENTS
• Chrome 88+ (or Edge, Brave, Opera)
• Active Jira Cloud account
• Board access (*.atlassian.net)

📝 PERMISSIONS EXPLAINED
• storage: Save your filter configurations locally
• activeTab: Access current tab URL to detect board context
• host_permissions (*.atlassian.net): Inject content script on Jira pages only

NO cookies, NO history access, NO cross-site tracking.

📧 SUPPORT
Report issues or request features: [YOUR_EMAIL or GITHUB_ISSUES_URL]

💻 OPEN SOURCE
View source code and contribute: [YOUR_GITHUB_REPO_URL]
```

#### B. Category Selection
Choose: **"Productivity"**

#### C. Language
Primary: **English**

### Step 3: Create Required Assets

I'll help you create templates for the required images:

#### Required Image Specifications

| Asset Type | Size | Format | Required |
|------------|------|--------|----------|
| Feature/Marquee | 1280x800px | PNG/JPEG | ✅ Yes |
| Small Tile | 440x280px | PNG/JPEG | ✅ Yes |
| Screenshots | 1280x800px or 640x400px | PNG/JPEG | ✅ Yes (1-5) |
| Extension Icons | 16, 48, 128px | PNG | ✅ Already have |

### Step 4: Create Privacy Policy

**You MUST host a privacy policy** because your extension uses `storage` and `host_permissions`.

Options:
1. Host on GitHub Pages (free)
2. Host on your personal website
3. Use a service like [TermsFeed](https://www.termsfeed.com/privacy-policy-generator/)

I'll create a template privacy policy for you below.

### Step 5: Package Your Extension

**Option A: Automatic Packaging (Recommended)**

Run this PowerShell command from your project root:

```powershell
# Create a clean build directory
$buildDir = "build"
$zipName = "jira-filter-manager-v1.0.0.zip"

# Remove old build if exists
if (Test-Path $buildDir) { Remove-Item -Recurse -Force $buildDir }
New-Item -ItemType Directory -Force -Path $buildDir | Out-Null

# Copy only necessary files
$filesToCopy = @(
    "manifest.json",
    "popup.html",
    "popup.js",
    "popup.css",
    "content.js",
    "background.js",
    "icons/"
)

foreach ($file in $filesToCopy) {
    $sourcePath = Join-Path (Get-Location) $file
    $destPath = Join-Path $buildDir $file
    
    if (Test-Path $sourcePath) {
        if ((Get-Item $sourcePath) -is [System.IO.DirectoryInfo]) {
            Copy-Item -Recurse $sourcePath $destPath
        } else {
            Copy-Item $sourcePath $destPath
        }
        Write-Host "✓ Copied: $file" -ForegroundColor Green
    }
}

# Create ZIP
Compress-Archive -Path "$buildDir\*" -DestinationPath $zipName -Force
Write-Host "`n✅ Package created: $zipName" -ForegroundColor Green
Write-Host "Size: $((Get-Item $zipName).Length / 1KB) KB" -ForegroundColor Cyan
```

**Option B: Manual Packaging**

1. Create a new folder called `build`
2. Copy these files ONLY:
   - `manifest.json`
   - `popup.html`
   - `popup.js`
   - `popup.css`
   - `content.js`
   - `background.js`
   - `icons/` folder
3. **DO NOT include**: `.git/`, `node_modules/`, `tests/`, `.github/`, `README.md`, etc.
4. Right-click the `build` folder → Send to → Compressed (zipped) folder
5. Rename to `jira-filter-manager-v1.0.0.zip`

### Step 6: Upload to Chrome Web Store

1. Go to [Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Click **"New Item"**
3. Upload your `.zip` file
4. Fill in the store listing:
   - **Name**: Jira Filter Manager
   - **Summary**: (132 char summary from above)
   - **Description**: (Full description from above)
   - **Category**: Productivity
   - **Language**: English
5. Upload promotional images:
   - Feature graphic (1280x800)
   - Small tile (440x280)
   - Screenshots (1-5 images)
6. Add **Privacy Policy URL**
7. Add **Support email or website**
8. Select distribution: **Public** or **Unlisted**
9. Choose pricing: **Free**

### Step 7: Privacy & Permissions Justification

The dashboard will ask you to justify your permissions. Use this:

**Storage Permission:**
```
Required to save user-defined filter configurations locally in chrome.storage.local. 
No data is sent to external servers. All data remains on the user's device.
```

**activeTab Permission:**
```
Required to read the current tab's URL to detect which Jira board the user is on. 
Used only when the extension popup is opened. Does not access tab content or history.
```

**host_permissions (*.atlassian.net):**
```
Required to inject content script on Jira Cloud pages to extract board context 
(board ID and current filter state) from the page URL. Only runs on Atlassian 
domains. No data collection or modification of page content.
```

### Step 8: Submit for Review

1. Review all information
2. Click **"Submit for Review"**
3. **Review time**: Usually 1-3 business days (can be up to 5-7 days)
4. You'll receive email updates on review status

---

## 📸 Creating Screenshots

### Recommended Screenshots (in order):

1. **Empty State** - First-time user experience
2. **Save Filter** - Form with filter name and emoji selection
3. **Filter List** - Multiple saved filters displayed
4. **Apply Filter** - Clicking a filter (show before/after if possible)
5. **Multi-Board** - Demonstrating board isolation

### Tips for Great Screenshots:
- Use a clean, professional Jira board (not production data!)
- 1280x800px preferred (or 640x400px minimum)
- Add subtle borders or shadows for polish
- Consider adding annotations/callouts
- Show the extension in action, not just the popup

---

## 🔒 Common Rejection Reasons (Avoid These!)

1. **Single Purpose Violation**: ✅ You're fine - clear single purpose
2. **Misleading Description**: ✅ Your description is accurate
3. **Privacy Policy Missing**: ⚠️ CREATE THIS!
4. **Low-Quality Images**: ⚠️ Make screenshots professional
5. **Broad Permissions**: ✅ Your permissions are minimal and justified
6. **Keyword Stuffing**: ✅ Your description is clean
7. **Broken Functionality**: ✅ Run your tests first!

---

## 📊 Post-Publishing Checklist

### After Approval:

- [ ] Test the published version from the Chrome Web Store
- [ ] Share the store link (format: `https://chrome.google.com/webstore/detail/YOUR_EXTENSION_ID`)
- [ ] Add store badge to your README
- [ ] Set up analytics (optional, privacy-respecting)
- [ ] Plan for updates (v1.1, v1.2, etc.)

### Updating Your Extension:

1. Increment `version` in `manifest.json` (e.g., "1.0.1")
2. Create new package zip
3. Upload to existing extension in dashboard
4. Review is usually faster for updates (1-2 days)

---

## 💰 Pricing & Monetization

Your extension is **Free** (no in-app purchases needed).

If you want to monetize later:
- Add premium features
- Offer paid support
- Corporate/enterprise licensing

---

## 🆘 Need Help?

- **Chrome Web Store Policies**: https://developer.chrome.com/docs/webstore/program-policies/
- **Publishing Guide**: https://developer.chrome.com/docs/webstore/publish/
- **Support**: https://support.google.com/chrome_webstore/

---

## ⏱️ Estimated Timeline

| Task | Time |
|------|------|
| Create developer account | 5-10 min |
| Write store listing | 30-45 min |
| Create screenshots | 1-2 hours |
| Write privacy policy | 30 min |
| Package extension | 5 min |
| Upload & submit | 15-20 min |
| **Initial submission** | **2-4 hours** |
| Chrome review | **1-7 days** |

---

## 🎉 Launch Checklist

Before hitting submit:

- [ ] Test extension thoroughly in Chrome
- [ ] Run Playwright tests: `npm test`
- [ ] Verify all links in description work
- [ ] Privacy policy is live and accessible
- [ ] Support email is monitored
- [ ] Screenshots are high quality
- [ ] Version is 1.0.0 in manifest
- [ ] .zip contains ONLY necessary files (no tests, no .git)
- [ ] Extension works on fresh Chrome profile

Ready to publish! 🚀
