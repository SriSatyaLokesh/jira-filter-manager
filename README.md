# Jira-Filter-Manager

[![CI](https://github.com/SriSatyaLokesh/jira-filter-manager/actions/workflows/ci.yml/badge.svg)](https://github.com/SriSatyaLokesh/jira-filter-manager/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-blue.svg)](https://chrome.google.com/webstore)

**Save and restore Jira board filter states with one click. Zero friction, 100% local.**

## Features ✨

- **Save Filters:** Capture current board filter state (sprint, assignee, labels, JQL)
- **One-Click Apply:** Restore saved filter with single click
- **Board-Isolated:** Filters saved per board, no cross-contamination
- **Keyboard Accessible:** Full Tab/Enter/Escape navigation support (WCAG 2.1 AA)
- **100% Local:** No API calls, no auth, no external servers
- **Fast:** < 200ms popup load time, instant filter application
- **Privacy-First:** All data stored locally in your browser
- **Smart Storage:** Warns at 80% usage, blocks at 95% to prevent data loss

## Installation 📦

### From Chrome Web Store (Recommended)
1. Visit [Chrome Web Store Link] (coming soon - v1.0 in review)
2. Click "Add to Chrome"
3. Navigate to any Jira board and click extension icon

### Manual Installation (Development)
1. Download or clone this repository
   ```bash
   git clone https://github.com/SriSatyaLokesh/jira-filter-manager.git
   ```
2. Open Chrome → `chrome://extensions/`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the extension directory
6. Navigate to Jira board and click extension icon

## Usage 🚀

### Save a Filter
1. Navigate to Jira board
2. Apply filters (sprint, assignee, labels, JQL, etc.)
3. Click extension icon
4. Enter filter name (e.g., "My Sprint", max 40 chars)
5. Select emoji icon (optional)
6. Click "Save Filter"

### Apply a Filter
1. Navigate to any Jira board (same board where filter was saved)
2. Click extension icon
3. Click saved filter → board instantly updates with saved state
4. Popup auto-closes after navigation

### Delete a Filter
1. Open extension popup
2. Hover over filter card
3. Click delete icon (🗑️)
4. Filter immediately removed

## Keyboard Shortcuts ⌨️

- **Tab:** Navigate between elements
- **Enter:** Activate focused element (save, apply, delete)
- **Escape:** Close popup
- **Arrow keys:** Navigate filter list
- **Delete:** Remove focused filter (when on filter card)

Focus states are WCAG 2.1 AA compliant with 3:1 contrast ratio.

## Technical Details 🔧

### Architecture
- **Technology:** Vanilla JavaScript (ES2022+), no framework
- **Storage:** chrome.storage.local (5MB quota)
- **Permissions:** Minimal (storage, activeTab, *.atlassian.net)
- **Performance:** < 200ms load time, < 5MB memory
- **Compatibility:** Chrome 88+, Edge, Brave, Opera

### Supported Jira Boards
- **Next-gen boards:** `/jira/software/c/projects/{project}/boards/{id}`
- **Classic boards:** `/secure/RapidBoard.jspa?rapidView={id}`
- **Direct links:** `/jira/software/projects/{project}/boards/{id}`

### What Gets Saved
- Sprint selection
- Assignee filters
- Labels, priorities, issue types
- Custom JQL queries
- Status filters
- Quick filters

**What's NOT saved:** Individual issue selections (pagination state)

## Privacy & Security 🔒

- **Zero external network calls** - fully offline operation
- **No Jira API access** - operates at browser URL layer only
- **No authentication** - no tokens, cookies, or credentials stored
- **Local-only data** - stored in chrome.storage.local on your device
- **Open source** - full code available for audit
- **No telemetry** - no analytics, tracking, or data collection

### Permissions Explained

| Permission | Why Needed |
|-----------|-----------|
| `storage` | Save filters to chrome.storage.local (5MB limit) |
| `activeTab` | Read current tab URL and navigate to saved filter URLs |
| `*.atlassian.net` | Detect board context on Jira Cloud pages only |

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
├── manifest.json          # Extension config (Manifest v3)
├── popup.html             # Popup UI structure
├── popup.css              # Styles (8px grid, modular type scale)
├── popup.js               # UI logic, storage, state management
├── content.js             # Board context extraction
├── background.js          # Service worker (message router)
└── icons/                 # Extension icons (16px, 48px, 128px)
```

### Local Development
```bash
# Clone repository
git clone https://github.com/SriSatyaLokesh/jira-filter-manager.git
cd jira-filter-manager

# Load in Chrome
1. chrome://extensions/
2. Enable "Developer mode"
3. "Load unpacked" → select directory

# No build step required (vanilla JS)
# Changes require extension reload via chrome://extensions/
```

### Testing
```bash
# Run Playwright E2E tests
npm install
npm test

# Manual testing checklist
- Save filter with/without query params
- Apply filter navigation works
- Delete filter removes it
- Storage quota warnings at 80%
- Keyboard navigation (Tab/Enter/Escape)
- Classic board detection
```

## Troubleshooting 🔍

### Extension icon doesn't appear
- Ensure you're on a Jira board page (not backlog/roadmap)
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
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for detailed guidelines.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

- **Issues:** [GitHub Issues](https://github.com/SriSatyaLokesh/jira-filter-manager/issues)
- **Discussions:** [GitHub Discussions](https://github.com/SriSatyaLokesh/jira-filter-manager/discussions)
- **Email:** [Your support email]

---

**Made with ❤️ for Jira users tired of reconstructing filter views**

*Jira® is a registered trademark of Atlassian. This extension is not affiliated with or endorsed by Atlassian.*

BoardDock is a **Manifest v3 Chrome Extension** with a client-side-only architecture:

```
┌─────────────────┐
│   Jira Board    │ ← User applies filters
└────────┬────────┘
         │
    ┌────▼─────┐
    │ Content  │ ← Extracts board ID and URL params
    │ Script   │
    └────┬─────┘
         │
    ┌────▼─────┐
    │  Popup   │ ← User saves/applies filters
    │    UI    │
    └────┬─────┘
         │
    ┌────▼─────┐
    │  Chrome  │ ← Stores filters per board
    │ Storage  │
    └──────────┘
```

### Components

- **`manifest.json`** — Extension configuration (Manifest v3)
- **`background.js`** — Lightweight service worker for message passing
- **`content.js`** — Runs on Jira pages, extracts board ID from URL
- **`popup.html/js/css`** — UI for managing filters (vanilla JS/CSS)

### How It Works

**Save Flow:**
1. Content script extracts board ID from URL (`/boards/123`)
2. Popup captures query parameters (`?sprint=456&assignee=user`)
3. Data stored in `chrome.storage.local` keyed by board

**Apply Flow:**
1. User clicks saved filter in popup
2. Extension constructs full URL: `baseUrl + savedParams`
3. `chrome.tabs.update()` navigates to new URL
4. Jira's React SPA detects URL change and re-renders board

**Key Insight:** Jira is a React SPA where URL changes trigger full board re-renders. BoardDock exploits this by manipulating URLs—no Jira API needed.

---

## 🛠️ Development

### Tech Stack

- **Language**: Vanilla JavaScript (ES6+)
- **Styling**: Vanilla CSS
- **Build**: TBD (post-research phase)
- **Testing**: Manual testing + Chrome Extension APIs

### Project Structure

```
jira-filter-manager/
├── manifest.json           # Extension manifest (Manifest v3)
├── background.js           # Service worker
├── content.js              # Content script (Jira page detector)
├── popup.html              # Popup UI
├── popup.js                # Popup logic
├── popup.css               # Popup styles
├── .github/
│   ├── docs/
│   │   ├── PRD.md          # Product requirements
│   │   ├── TRD.md          # Technical requirements
│   │   └── ARCHITECTURE.md # Architecture overview
│   └── copilot-instructions.md  # AI agent guidance
└── README.md
```

### Storage Schema

```js
{
  "board_123": {
    "filters": [
      {
        "id": "uuid-v4",
        "name": "Current Sprint",
        "icon": "🚀",
        "queryParams": "sprint=456&assignee=currentUser()",
        "timestamp": 1709000000000
      }
    ]
  }
}
```

### Running Locally

1. Make code changes
2. Go to `chrome://extensions/`
3. Click the refresh icon ↻ on the BoardDock extension
4. Test changes on a Jira board

### Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Follow the [GSD framework](https://github.com/SriSatyaLokesh/jira-filter-manager/tree/main/.github/instructions) for structured development
4. Commit your changes (`git commit -m 'feat: add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

---

## 🔒 Privacy

- **No data leaves your browser** — All filters stored in `chrome.storage.local`
- **No tracking** — BoardDock does not collect analytics or telemetry
- **No permissions abuse** — Extension only accesses Jira URLs (`*.atlassian.net`)
- **Open source** — Audit the code yourself

---

## 🐛 Known Limitations

- **Jira Cloud only** — Does not support Jira Server/Data Center
- **URL-dependent** — Relies on Jira's URL structure (may break if Atlassian changes it)
- **No metadata** — Cannot fetch sprint names or user display names (stores raw params)
- **Storage limit** — Chrome's `storage.local` has a 5MB quota

---

## 🗺️ Roadmap

### Phase 1: Foundation ✅
- Chrome extension scaffold
- Basic save/apply functionality

### Phase 2: Core Features (In Progress)
- Filter CRUD operations
- Icon picker
- Storage management

### Phase 3: Polish
- Error handling
- Edge case coverage
- UI/UX improvements

### Phase 4: Advanced Features
- Export/import filters
- Filter sharing (JSON export)
- Usage analytics (local only)

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for:
- Setting up your development environment
- Code standards and best practices
- Pull request process
- Testing guidelines

Found a bug? Have a feature request? Open an [issue](https://github.com/SriSatyaLokesh/jira-filter-manager/issues)!

---

## 🙏 Acknowledgments

Built with the [GSD (Get Stuff Done) framework](https://github.com/affaan-m/everything-claude-code) for structured AI-assisted development.

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/SriSatyaLokesh/jira-filter-manager/issues)
- **Discussions**: [GitHub Discussions](https://github.com/SriSatyaLokesh/jira-filter-manager/discussions)
- **Documentation**: [GitHub Wiki](https://github.com/SriSatyaLokesh/jira-filter-manager/wiki)

---

**Made with ❤️ for Jira users who value their time**

<div align="center">
  <sub>Made with ❤️ for Jira users tired of filter fatigue</sub>
</div>
