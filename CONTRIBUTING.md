# Contributing to Jira-Filter-Manager

Thank you for your interest in contributing! This Chrome extension helps Jira users save and restore board filter states with zero friction.

## 🎯 Project Philosophy

- **Minimum Surface Area:** Every permission, API, and component that doesn't exist cannot break or be exploited
- **Browser-Native First:** Prefer native APIs over libraries
- **Zero Dependencies:** Vanilla JavaScript (ES2022+), no frameworks
- **Privacy-First:** No external network calls, fully local operation

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (for Playwright tests only)
- Chrome 88+ or any Chromium-based browser
- Basic understanding of Chrome Extension APIs (Manifest v3)

### Local Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/jira-filter-manager.git
   cd jira-filter-manager
   ```

2. **Install Dependencies** (for testing only)
   ```bash
   npm install
   ```

3. **Load Extension in Chrome**
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top-right toggle)
   - Click "Load unpacked"
   - Select the project directory
   - Navigate to any Jira board to test

4. **Make Changes**
   - Edit core files: `popup.js`, `popup.html`, `popup.css`, `content.js`, `background.js`
   - Refresh extension in `chrome://extensions/` after changes
   - Reload popup/page to see updates

5. **Run Tests**
   ```bash
   npm test                 # Run all Playwright tests
   npm run test:ui         # Run tests with UI
   npm run test:debug      # Debug mode
   ```

## 📝 Code Standards

### JavaScript/CSS
- **Follow existing patterns:** Check [@.github/skills/coding-standards/SKILL.md](.github/skills/coding-standards/SKILL.md)
- **Vanilla ES2022+:** No TypeScript, no frameworks
- **Immutability:** Always use spread operators (`...`), never mutate
- **Error handling:** All async operations must have try-catch blocks
- **Clear naming:** `isUserAuthenticated` not `flag`, `calculateTotal` not `calc`

### Documentation
- **JSDoc for public APIs:** Document all exported functions
- **Explain WHY, not WHAT:** `// Use exponential backoff to avoid rate limits` ✅
- **Self-documenting code:** Clear names > excessive comments

### Commit Messages
Follow [Conventional Commits](https://www.conventionalcommits.org/):
```
feat(popup): add keyboard navigation for filter list
fix(storage): handle quota exceeded gracefully
docs(readme): update installation instructions
test(e2e): add filter apply flow coverage
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`

## 🔍 What to Contribute

### High-Priority Areas
- **Browser compatibility:** Testing on Edge, Brave, Opera
- **Accessibility improvements:** WCAG 2.1 AAA compliance
- **Performance optimization:** Reduce popup load time
- **Test coverage:** E2E tests for edge cases
- **Documentation:** Improve user guides, add code examples

### Feature Requests
Before implementing new features:
1. Open an issue to discuss the use case
2. Ensure it aligns with project philosophy (minimal, local-first)
3. Consider security/privacy implications
4. Get maintainer approval before starting work

**Features we WON'T accept:**
- External API calls or network requests
- Analytics/telemetry/tracking
- Additional permissions beyond `storage`, `activeTab`, `*.atlassian.net`
- Dependencies on external libraries (except dev dependencies for testing)

## 🧪 Testing Guidelines

### Manual Testing Checklist
Before submitting a PR, verify:
- [ ] Extension loads without errors in `chrome://extensions/`
- [ ] Popup opens on Jira board pages
- [ ] Filters save correctly
- [ ] Filters apply and restore board state accurately
- [ ] Filters delete without trace
- [ ] Non-Jira pages show appropriate state
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Storage quota warnings appear at 80% usage
- [ ] No console errors or warnings

### Automated Tests
Run Playwright tests before submitting:
```bash
npm test
```

Expected: All 7 test suites pass (installation, storage, UI states, save, apply, delete, E2E flow)

## 📦 Pull Request Process

1. **Create a feature branch**
   ```bash
   git checkout -b feat/your-feature-name
   ```

2. **Make atomic commits**
   - One logical change per commit
   - Clear commit messages
   - Test before committing

3. **Update documentation**
   - Update README.md if user-facing changes
   - Add JSDoc comments for new functions
   - Update PRIVACY_POLICY.md if permissions change

4. **Run tests**
   ```bash
   npm test
   ```

5. **Submit PR**
   - Use the PR template (auto-populated)
   - Link related issues
   - Add screenshots for UI changes
   - Request review from maintainers

6. **Address review feedback**
   - Make requested changes
   - Push new commits (no force-push during review)
   - Re-request review when ready

## 🐛 Bug Reports

Use GitHub Issues with:
- **Chrome version:** Check in `chrome://version/`
- **Extension version:** Check in `chrome://extensions/`
- **Steps to reproduce:** Exact actions to trigger the bug
- **Expected behavior:** What should happen
- **Actual behavior:** What actually happens
- **Screenshots:** If UI-related
- **Console errors:** From DevTools Console tab

## 💡 Feature Requests

Open an issue with:
- **Use case:** What problem does this solve?
- **Current workaround:** How do users handle this now?
- **Proposed solution:** How should it work?
- **Alternatives considered:** Other approaches you've thought about
- **Privacy/security impact:** Does this require new permissions or external calls?

## 📧 Questions?

- **General questions:** Open a GitHub Discussion
- **Bug reports:** GitHub Issues
- **Security concerns:** See SECURITY.md (email maintainer)

## 🙏 Recognition

Contributors will be acknowledged in:
- GitHub contributors list (automatic)
- Release notes for significant contributions
- README.md (for major features)

Thank you for helping make Jira-Filter-Manager better! 🎉
