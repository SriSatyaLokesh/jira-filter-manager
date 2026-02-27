# Jira Filter Manager

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-blue.svg)](https://chrome.google.com/webstore)

**Stop wasting time recreating the same Jira filters. Save them once, apply them instantly.**

<div align="center">
  <img src="icons/icon-128.png" alt="Jira Filter Manager" width="128" height="128">
</div>

---

## Why You Need This

Tired of setting up the same Jira filters every time you switch boards? 

**Before:** Click sprint dropdown → Select current sprint → Choose assignee → Add labels → Apply filters (*repeat 10x daily*)

**After:** Click extension → Click saved filter → Done ✨

---

## What It Does

🎯 **Save Your Favorite Filters** - Capture any combination of sprints, assignees, labels, statuses, and custom JQL with one click

⚡ **Apply Instantly** - Restore your saved filters with a single click - no more dropdown hunting

📂 **Stay Organized** - Name your filters, add emoji icons, and organize by board

🔒 **100% Private** - Everything stays on your computer. No servers, no tracking, no data collection

⌨️ **Keyboard Friendly** - Navigate with Tab, Enter, and Escape keys for power users

---

## Get Started in 30 Seconds

### Install from Chrome Web Store *(Coming Soon)*
1. 🌐 Visit the [Chrome Web Store](https://chrome.google.com/webstore) (v1.0 in review)
2. 🖱️ Click "Add to Chrome"
3. ✅ Done! Go to any Jira board and click the extension icon

### Install Manually (For Now)
1. 📥 [Download the latest release](https://github.com/SriSatyaLokesh/jira-filter-manager/releases)
2. 📂 Extract the ZIP file to a folder
3. 🔧 Open Chrome and go to `chrome://extensions/`
4. 🛠️ Turn on "Developer mode" (toggle in top-right corner)
5. 📦 Click "Load unpacked" and select the extracted folder
6. 🎉 Visit any Jira board and click the extension icon to start!

## Usage 🚀

### Save a Filter
1. How to Use

### 💾 Saving a Filter

1. 📍 Go to your Jira board and set up the filters you want (sprint, assignee, labels, etc.)
2. 🔵 Click the extension icon in your Chrome toolbar
3. ✏️ Give your filter a memorable name (like "My Current Sprint")
4. 😀 Pick an emoji icon (optional, but fun!)
5. 💾 Click "Save Filter"

**Done!** Your filter is saved and ready to use anytime.

---

### ⚡ Using a Saved Filter

1. 📍 Go to the same Jira board
2. 🔵 Click the extension icon
3. 🖱️ Click your saved filter
4. ✨ Watch your board update instantly!

The popup closes automatically, and you're back to work in under 2 seconds.

---

### 🗑️ Deleting a Filter

1. 🔵 Open the extension popup
2. 🎯 Find the filter you want to remove
3. 🗑️ Click the trash icon
4. ✅ Filter deleted permanently

---What Works

### ✅ Filters You Can Save
- 🏃 Sprint selections
- 👤 Assignee filters  
- 🏷️ Labels and priorities
- 📊 Status filters
- ⚙️ Issue types
- 🔍 Custom JQL queries
- ⚡ Quick filters

### ✅ Supported Jira Boards
- ✅ Jira Cloud (next-gen boards)
- ✅ Jira Cloud (classic boards)
- ❌ Jira Server/Data Center (*not supported*)

### ✅ Works On These Browsers
- ✅ Google Chrome
- ✅ Microsoft Edge
- ✅ Brave Browser
- ✅ Opera Browser
- ❌Your Privacy Matters 🔒

**We take your privacy seriously. Here's our promise:**

✅ **Everything stays on YOUR computer** - No cloud storage, no servers, nothing leaves your device

✅ **No tracking or analytics** - We don't know who you are or how you use the extension

✅ **No data collection** - We literally can't see your filters or Jira data

✅ **No login required** - Works instantly without any account or authentication

✅ **Open source** - The entire code is public. [Audit it yourself](https://github.com/SriSatyaLokesh/jira-filter-manager) if you don't believe us

### What Permissions We Need (and Why)

When you install, Chrome will ask for these permissions:

| Permission | Why We Need It |
|-----------|----------------|
| 📦 **Storage** | To save your filters on your computer |
| 🌐 **Access to Jira sites** | To read the Jira board URL and apply your saved filters |

**That's it.** We don't ask for access to your browsing history, your cookies, or anything else.ira Cloud pages only |

**We do NOT request:** `cookies`, `history`, `webRequest`, `tabs` (global), or `<all_urls>`

## Browser Compatibility

| Browser | Status | Tested Version |
|---------|--------|----------------|
| Chrome | ✅ Fully Supported | 88+ |
| Edge | ✅ Fully Supported | Chromium-based |
| Brave | ✅ Fully Supported | Latest |
| Opera | ✅ Fully Supported | Chromium-based |
| Firefox | ❌ Not supported | MV3 differences |

## Development 🛠️

### Project Structure
```
jira-filter-manager/
---nsure you're on a Jira board page (not backlog/roadmap)
- Check URL contains `/boards/{id}` or `?rapidView={id}`
- Extension only works on `*.atlassian.net` domains

### Filters not saving
- Check storage quota: Open popup, check console for warnings
- Reached 95% limit? Delete old filters to free space
- Try refresh: Close popup, reload Jira page, retry

### Filter doesn't apply correctly
- Jira may have changed URL structure (rare)
- Saved filter might be from different Jira workspace
- Check console for navigation errors (F12 → Console)

### Popup doesn't open
- Reload extension: chrome://extensions/ → Click refresh icon
- Check service worker: Click "service worker" link for logs
- Clear cache: Right-click reload button → "Empty Cache and Hard Reload"

## Roadmap 🗺️

### v1.0 MVP ✅ (You are here)
- [x] Save/apply/delete filters
- [x] Board context detection
- [x] Keyboard accessibility
- [x] Performance optimization (< 200ms load)
- [x] Storage quota monitoring

### v1.1 (Planned)
- [ ] Drag-to-reorder filters
- [ ] Filter groups/folders
- [ ] Export/import filters
- [ ] Recently used sorting
- [ ] Dark mode support

### v1.2 (Future)
- [ ] Multi-board filter application
- [ ] Filter sharing (via URL)
- [ ] Custom keyboard shortcuts
- [ ] Firefox support (MV3 compatibility)

## Contributing 🤝

Contributions welcome! Please:
1. Fork the reposi

### 🤔 The extension icon isn't showing up
- Make sure you're on a Jira **board** page (not the backlog or roadmap)
- The extension only works on Jira Cloud (`*.atlassian.net`)

### 🤔 My filters aren't saving
- You might have hit the storage limit (5MB)
- Open the popup - you'll see a warning if you're running out of space
- Delete some old filters you don't use anymore

### 🤔 The popup won't open
- Go to `chrome://extensions/` and click the refresh icon (↻) on Jira Filter Manager
- Try reloading the Jira page

### 🤔 Still having issues?
[Open an issue on GitHub](https://github.com/SriSatyaLokesh/jira-filter-manager/issues) and we'll help you out!

*Jira® is a registered trademark of Atlassian. This extension is not affiliated with or endorsed by Atlassian.*

BoardDock is a **Manifest v3 Chrome Extension** with a client-side-only architecture:
What's Coming Next

We're constantly improving! Here's what's on the roadmap:

**v1.1** *(Next Release)*
- 🌙 Dark mode
- 📁 Filter folders/groups
- 🔄 Drag to reorder filters
- 📤 Export/import your filters

**v1.2** *(Future)*
- 🦊 Firefox support
- 🔗 Share filters with teammates
- ⌨️ Custom keyboard shortcuts
- 🎯 Apply filters across multiple boards

Have an idea? [Suggest a feature!](https://github.com/SriSatyaLokesh/jira-filter-manager/issues

### Components

- **`manifest.json`** — Extension configuration (Manifest v3)
- **`background.js`** — Lightweight service worker for message passing
---

## Help & Support

💬 **Questions?** [Ask in Discussions](https://github.com/SriSatyaLokesh/jira-filter-manager/discussions)

🐛 **Found a bug?** [Report it here](https://github.com/SriSatyaLokesh/jira-filter-manager/issues)

💡 **Have an idea?** [Suggest a feature](https://github.com/SriSatyaLokesh/jira-filter-manager/issues)

👨‍💻 **Want to contribute?** Check out our [Contributing Guide](CONTRIBUTING.md)

---

## License

This project is open source under the [MIT License](LICENSE). Free to use, modify, and share!
## 🛠️ Development

### Tech Stack

- **Language**: Vanilla JavaScript (ES6+)
- **Styling**: Vanilla CSS
<div align="center">

**Made with ❤️ for Jira users who are tired of filter fatigue**

*Jira® is a registered trademark of Atlassian. This extension is not affiliated with or endorsed by Atlassian.*

⭐ **Like this extension?** Star us on [GitHub](https://github.com/SriSatyaLokesh/jira-filter-manager)!
