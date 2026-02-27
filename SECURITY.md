# Security Policy

## 🔒 Security Philosophy

Jira-Filter-Manager is built with security-by-design principles:

- **Zero external network calls** - No data leaves your browser
- **Minimal permissions** - Only `storage`, `activeTab`, and `*.atlassian.net` host access
- **No API access** - Operates at browser URL layer only, never touches Jira API
- **Local-only storage** - Uses `chrome.storage.local` on your device
- **Open source** - Full source code available for audit
- **No authentication** - Extension never handles tokens, cookies, or credentials

## 🛡️ Supported Versions

We provide security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## 🐛 Reporting a Vulnerability

If you discover a security vulnerability, please follow these steps:

### For Immediate Threats (Critical/High Severity)
- Create a Github Issue and tag me

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if you have one)

**Do NOT:**
- Open a public GitHub issue for security vulnerabilities
- Disclose the vulnerability publicly before a fix is available

### For Lower-Severity Issues
Open a private security advisory:
1. Go to [Security Advisories](https://github.com/SriSatyaLokesh/jira-filter-manager/security/advisories)
2. Click "Report a vulnerability"
3. Fill in the details

### Response Timeline
- **Initial response**: Within 48 hours
- **Status update**: Within 7 days
- **Fix timeline**: Depends on severity (critical: 7 days, high: 14 days, medium: 30 days)

## 🔍 Security Scope

### In Scope
- Chrome extension security vulnerabilities (XSS, code injection, etc.)
- Permission escalation beyond declared permissions
- Data leakage from `chrome.storage.local`
- Privacy violations (undisclosed data collection/transmission)
- Manifest v3 security issues
- Content Security Policy bypasses

### Out of Scope
- Jira Cloud vulnerabilities (report to Atlassian)
- Browser vulnerabilities (report to Chrome/Edge/Brave)
- Social engineering attacks
- Physical access to user's device
- Attacks requiring user's Chrome to be already compromised

## 🏆 Recognition

Security researchers who responsibly disclose vulnerabilities will be:
- Credited in release notes (if desired)
- Listed in CONTRIBUTORS.md
- Mentioned in the GitHub Security Advisory

## 🔐 Security Best Practices

When using this extension:
- Keep Chrome/Edge updated to the latest version
- Only install from official Chrome Web Store or verified source
- Review permissions before installing
- Audit the source code yourself (it's open source!)
- Report any suspicious behavior immediately

## 📜 Security Audits

- **Last audit**: N/A (v1.0 pre-release)
- **Next scheduled audit**: After v1.0 public release

We welcome independent security audits. If you're conducting one, please contact us first.

## 🚨 Past Security Issues

No security vulnerabilities have been reported or fixed as of v1.0.0.

---

**Thank you for helping keep Jira-Filter-Manager secure!** 🙏
