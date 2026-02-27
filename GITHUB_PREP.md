# GitHub Preparation Checklist

This checklist will help you prepare your repository for GitHub publication.

## ✅ Pre-Push Checklist

### 1. Clean Up Unnecessary Directories

Remove directories that were used for local development but shouldn't be in the public repo:

```powershell
# Remove the cloned everything-claude-code directory
Remove-Item -Recurse -Force everything-claude-code

# Remove the typo directory if it exists
Remove-Item -Recurse -Force testsroject -ErrorAction SilentlyContinue

# These are already gitignored, but ensure they're gone from staging:
git rm -r --cached .gsd/ -ErrorAction SilentlyContinue
git rm -r --cached test-results/ -ErrorAction SilentlyContinue
git rm -r --cached node_modules/ -ErrorAction SilentlyContinue
```

### 2. Update Personal Information

Replace placeholder email addresses in these files:
- [ ] SECURITY.md → Change `srisatyalokesh@example.com` to your actual email
- [ ] CODE_OF_CONDUCT.md → Change `srisatyalokesh@example.com` to your actual email

### 3. Verify Core Files

Ensure these essential files are present:
- [x] LICENSE
- [x] README.md
- [x] CONTRIBUTING.md
- [x] SECURITY.md
- [x] CODE_OF_CONDUCT.md
- [x] PRIVACY_POLICY.md
- [x] .gitignore
- [x] manifest.json

### 4. Check Extension Files

Verify all extension files are present:
- [x] manifest.json
- [x] popup.html
- [x] popup.js
- [x] popup.css
- [x] content.js
- [x] background.js
- [x] icons/ directory with icon-16.png, icon-48.png, icon-128.png

### 5. Run Tests Locally

```powershell
# Install dependencies if needed
npm install

# Run all tests
npm test

# Verify no failures
```

### 6. Review Git Status

```powershell
# Check what will be committed
git status

# Check for any sensitive files
git ls-files | Select-String -Pattern "\.env|secret|key|token|password"

# Should return nothing!
```

### 7. Create Initial Commit

If this is your first commit to a clean repo:

```powershell
# Stage all files
git add .

# Create initial commit
git commit -m "feat: initial release - Jira Filter Manager v1.0.0

Chrome extension for saving and restoring Jira board filter states.

Features:
- Save/apply/delete filters with one click
- Board-isolated storage
- Keyboard accessible (WCAG 2.1 AA)
- 100% local, zero external calls
- Smart storage quota management

Core files:
- Extension: manifest.json, popup.*, content.js, background.js
- Documentation: README, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT
- Testing: Playwright E2E tests (7 suites)
- CI/CD: GitHub Actions workflow"
```

### 8. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `jira-filter-manager`
3. Description: "Chrome extension to save and restore Jira board filter states with one click"
4. Visibility: **Public** ✅
5. **DO NOT** initialize with README (you already have one)
6. Click "Create repository"

### 9. Connect Local to GitHub

```powershell
# Add GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/SriSatyaLokesh/jira-filter-manager.git

# Verify remote
git remote -v

# Push to GitHub
git push -u origin main

# If your branch is called 'master', use:
# git push -u origin master
```

### 10. Configure GitHub Repository Settings

After pushing, go to your GitHub repo settings:

#### General
- [ ] Add description: "Chrome extension to save and restore Jira board filter states"
- [ ] Add topics: `chrome-extension`, `jira`, `productivity`, `browser-extension`, `atlassian`
- [ ] Add a website URL (if you have documentation site)

#### Features
- [x] Issues (enabled)
- [x] Discussions (enabled for community)
- [x] Wikis (optional - for extended documentation)
- [ ] Projects (optional)

#### Security
- [x] Enable "Private vulnerability reporting"
- [x] Enable "Dependabot alerts"

#### Pages (Optional)
If you want to host documentation:
- Enable GitHub Pages
- Source: Deploy from a branch → `main` → `/docs`

### 11. Add Repository Topics

Add these topics to help discoverability:
```
chrome-extension
manifest-v3
jira
atlassian
productivity
browser-extension
vanilla-javascript
local-storage
privacy-first
```

### 12. Create First Release

After successful push:

1. Go to Releases → "Create a new release"
2. Click "Choose a tag" → Create new tag: `v1.0.0`
3. Release title: "v1.0.0 - Initial Release"
4. Description:
   ```markdown
   # 🎉 Initial Release

   First public release of Jira-Filter-Manager!

   ## ✨ Features
   - Save Jira board filter states with one click
   - Restore saved filters instantly
   - Delete filters you no longer need
   - Board-isolated storage (no cross-contamination)
   - Keyboard accessible (WCAG 2.1 AA)
   - 100% local operation, zero external calls
   - Smart storage quota management

   ## 📦 Installation
   1. Download `jira-filter-manager.zip` from Assets below
   2. Extract the zip file
   3. Open Chrome → `chrome://extensions/`
   4. Enable "Developer mode"
   5. Click "Load unpacked"
   6. Select the extracted directory

   ## 🔗 Links
   - [User Guide](https://github.com/SriSatyaLokesh/jira-filter-manager#usage-)
   - [Contributing](https://github.com/SriSatyaLokesh/jira-filter-manager/blob/main/CONTRIBUTING.md)
   - [Report Issues](https://github.com/SriSatyaLokesh/jira-filter-manager/issues)

   ## ⚠️ Chrome Web Store Submission
   This extension is currently under review for Chrome Web Store publication.
   ```

5. Attach packaged extension (create with `package-for-store.ps1`)
6. Click "Publish release"

### 13. Update README After GitHub URL

After creating the repo, update any placeholder URLs in README.md if needed.

### 14. Enable Branch Protection (Recommended)

Settings → Branches → Add rule for `main`:
- [ ] Require pull request reviews before merging
- [ ] Require status checks to pass (CI must pass)
- [ ] Require branches to be up to date
- [ ] Include administrators

---

## 🚀 Quick Push Commands

If you've completed all steps above, here's the fast track:

```powershell
# Remove unnecessary directories
Remove-Item -Recurse -Force everything-claude-code

# Update email addresses in SECURITY.md and CODE_OF_CONDUCT.md first!

# Stage and commit
git add .
git commit -m "chore: prepare for GitHub publication

- Remove development artifacts
- Add LICENSE, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT
- Add GitHub Actions CI workflow
- Add issue templates
- Update README with badges and proper links
- Configure .gitignore for public repo"

# Add remote and push
git remote add origin https://github.com/SriSatyaLokesh/jira-filter-manager.git
git push -u origin main
```

---

## 📋 Post-Push Verification

After pushing, verify:
- [ ] All files visible on GitHub
- [ ] CI workflow triggered automatically
- [ ] README renders correctly with badges
- [ ] Issue templates work
- [ ] Security policy visible
- [ ] No sensitive files leaked (check commits)
- [ ] GitHub Actions run successfully

---

## ✅ You're Ready!

Once all checkboxes are complete, your repository is ready for public use! 🎉

Share your repo:
```
https://github.com/SriSatyaLokesh/jira-filter-manager
```

## 📣 Promote Your Extension

After publishing:
1. Star your own repo (shows activity)
2. Share on Reddit: r/chrome, r/productivity, r/jira
3. Share on Twitter/X with #ChromeExtension #Jira #Productivity
4. Share on relevant Slack/Discord communities
5. Submit to extension directories/lists
6. Write a blog post about building it

Good luck! 🚀
