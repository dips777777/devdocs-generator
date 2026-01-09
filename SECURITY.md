# Security Policy

## Security Practices

DevDocs Generator is built with security as a top priority. This document outlines our security practices and how we protect user data.

## Data Privacy

### What We Collect
- **Nothing.** DevDocs Generator does not collect, store, or transmit any user data to external servers.

### How Analysis Works
1. All analysis happens **locally** in your browser
2. Network requests are intercepted using Chrome's webRequest API
3. Data is temporarily stored in Chrome's local storage
4. No data leaves your computer unless you explicitly export it

### Data Storage
- Analysis results are stored locally using Chrome's storage API
- Maximum of 50 analyses are kept (older ones are automatically deleted)
- You can clear all data at any time from the extension settings

## Permissions Explained

DevDocs Generator requests the following permissions:

### `activeTab`
**Why:** To analyze the current webpage's DOM structure and content.
**Scope:** Only the active tab when you click "Analyze"

### `storage`
**Why:** To save your settings and analysis history locally.
**Scope:** Local storage only, never synced to cloud

### `webRequest`
**Why:** To intercept network requests and analyze API endpoints.
**Scope:** Only when analysis is running, data never sent externally

### `<all_urls>` (host permissions)
**Why:** To allow analysis on any website you visit.
**Scope:** Only activated when you explicitly click "Analyze"

## Security Features

### Content Security Policy (CSP)
Strict CSP prevents execution of inline scripts and unauthorized resources.

### Data Sanitization
All collected data is sanitized to remove:
- Passwords
- API keys
- Authorization tokens
- Session cookies
- Other sensitive information

### Minimal Attack Surface
- No external dependencies in production build
- No remote code execution
- No eval() or similar dangerous functions
- TypeScript for type safety

## Reporting Vulnerabilities

If you discover a security vulnerability, please email:
**security@devdocsgenerator.com**

Please include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

We will respond within 48 hours and work to fix the issue promptly.

## Security Audit

Last security audit: January 2026
Status: ✅ No vulnerabilities found

## Updates

We regularly update dependencies and monitor for security issues. Enable auto-updates in Chrome to always have the latest secure version.

## Best Practices for Users

1. **Review Permissions** - Understand what permissions the extension needs
2. **Keep Updated** - Always use the latest version
3. **Export Carefully** - Be mindful of what data you export and share
4. **Report Issues** - If something seems wrong, report it immediately

---

**Your security is our priority. Thank you for using DevDocs Generator!**
