# DevDocs Generator

**Automatically generate comprehensive technical documentation for any website or web application.**

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Manifest](https://img.shields.io/badge/manifest-v3-orange.svg)

## 🚀 Features

### Comprehensive Analysis
- **DOM Structure** - Analyze HTML structure, semantic elements, component hierarchy
- **Framework Detection** - Automatically detect React, Vue, Angular, Svelte, Next.js, Nuxt, and more
- **API Endpoints** - Map all REST APIs, GraphQL queries, and WebSocket connections
- **Asset Catalog** - Inventory images, stylesheets, scripts, fonts, and third-party resources
- **Routing Analysis** - Understand SPA/MPA routing patterns and navigation flows
- **State Management** - Detect Redux, MobX, Vuex, Zustand, and other state libraries
- **Security Audit** - Check HTTPS, CSP, security headers, and identify vulnerabilities
- **Performance Metrics** - Measure load times, FCP, LCP, and resource usage

### Multiple Export Formats
- **Markdown** (.md) - GitHub-friendly, version control ready
- **HTML** (.html) - Interactive, self-contained documentation
- **PDF** (.pdf) - Professional, shareable format
- **JSON** (.json) - Programmatic access for automation

### Developer-Friendly
- **One-Click Analysis** - Generate documentation in seconds
- **Privacy-First** - All analysis happens locally, no data sent to servers
- **Secure** - Minimal permissions, strict CSP, no vulnerabilities
- **Modern UI** - Beautiful, intuitive interface with dark mode support

## 📦 Installation

### From Source

1. Clone this repository:
   \`\`\`bash
   git clone https://github.com/yourusername/devdocs-generator.git
   cd devdocs-generator
   \`\`\`

2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Build the extension:
   \`\`\`bash
   npm run build
   \`\`\`

4. Load in Chrome:
   - Open Chrome and navigate to \`chrome://extensions/\`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the \`dist\` folder

### From Chrome Web Store

*Coming soon!*

## 🎯 Usage

1. **Navigate** to any website you want to document
2. **Click** the DevDocs Generator extension icon
3. **Click** "Analyze Current Page"
4. **Wait** for analysis to complete (usually 5-10 seconds)
5. **Export** documentation in your preferred format

## 🛠️ Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Scripts

\`\`\`bash
# Development build with watch mode
npm run dev

# Production build
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run type-check
\`\`\`

### Project Structure

\`\`\`
extension/
├── src/
│   ├── background/          # Background service worker
│   ├── content/             # Content scripts and analyzers
│   │   └── analyzers/       # Individual analyzer modules
│   ├── generators/          # Documentation generators
│   ├── popup/               # Extension popup UI
│   ├── options/             # Settings page
│   ├── types/               # TypeScript type definitions
│   └── utils/               # Utility functions
├── assets/                  # Icons and static assets
├── tests/                   # Unit tests
├── manifest.json            # Extension manifest
├── package.json
├── tsconfig.json
└── webpack.config.js
\`\`\`

## 🔒 Security

DevDocs Generator takes security seriously:

- ✅ **Manifest V3** - Latest Chrome extension standard
- ✅ **Minimal Permissions** - Only requests necessary permissions
- ✅ **Local Processing** - All analysis happens in your browser
- ✅ **No Tracking** - Zero analytics or telemetry
- ✅ **Data Sanitization** - Sensitive data automatically redacted
- ✅ **Content Security Policy** - Strict CSP prevents XSS

See [SECURITY.md](SECURITY.md) for more details.

## 📝 Use Cases

### Leaving a Company
Generate comprehensive handover documentation for the websites/apps you built.

### Code Review
Quickly understand the architecture of a new codebase.

### Security Audit
Identify potential security issues and vulnerabilities.

### Performance Analysis
Benchmark and optimize website performance.

### API Documentation
Automatically catalog all API endpoints and their usage.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit your changes (\`git commit -m 'Add some AmazingFeature'\`)
4. Push to the branch (\`git push origin feature/AmazingFeature\`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with TypeScript, Webpack, and jsPDF
- Inspired by the need for better developer handover processes
- Thanks to all contributors and users!

## 📧 Support

If you encounter any issues or have questions:

- Open an issue on GitHub
- Email: support@devdocsgenerator.com

---

**Made with ❤️ for developers who document their work**
