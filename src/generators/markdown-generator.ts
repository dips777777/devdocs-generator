import { AnalysisResult } from '../types';

/**
 * Generates Markdown documentation from analysis results
 */
class MarkdownGenerator {
    /**
     * Generate complete Markdown documentation
     */
    static generate(analysis: AnalysisResult): string {
        const sections: string[] = [];

        // Header
        sections.push(this.generateHeader(analysis));
        sections.push('');

        // Table of Contents
        sections.push(this.generateTOC());
        sections.push('');

        // Overview
        sections.push(this.generateOverview(analysis));
        sections.push('');

        // Framework & Technologies
        sections.push(this.generateFrameworkSection(analysis));
        sections.push('');

        // DOM Structure
        sections.push(this.generateDOMSection(analysis));
        sections.push('');

        // API Endpoints
        sections.push(this.generateNetworkSection(analysis));
        sections.push('');

        // Assets
        sections.push(this.generateAssetsSection(analysis));
        sections.push('');

        // Routing
        sections.push(this.generateRoutingSection(analysis));
        sections.push('');

        // State Management
        sections.push(this.generateStateSection(analysis));
        sections.push('');

        // Security
        sections.push(this.generateSecuritySection(analysis));
        sections.push('');

        // Performance
        sections.push(this.generatePerformanceSection(analysis));
        sections.push('');

        // Performance Profile (Core Web Vitals)
        if (analysis.performanceProfile) {
            sections.push(this.generatePerformanceProfileSection(analysis));
            sections.push('');
        }

        // Build & Deployment
        if (analysis.buildAnalysis) {
            sections.push(this.generateBuildSection(analysis));
            sections.push('');
        }

        // Testing & Coverage
        if (analysis.testingAnalysis) {
            sections.push(this.generateTestingSection(analysis));
            sections.push('');
        }

        // Error Handling & Logging
        if (analysis.errorAnalysis) {
            sections.push(this.generateErrorSection(analysis));
            sections.push('');
        }

        // Third-Party Services
        if (analysis.thirdParty && analysis.thirdParty.total > 0) {
            sections.push(this.generateThirdPartySection(analysis));
            sections.push('');
        }

        // Accessibility
        if (analysis.accessibilityAnalysis) {
            sections.push(this.generateAccessibilitySection(analysis));
            sections.push('');
        }

        // Internationalization
        if (analysis.i18nAnalysis) {
            sections.push(this.generateI18nSection(analysis));
            sections.push('');
        }

        // Browser Compatibility
        if (analysis.compatibilityAnalysis) {
            sections.push(this.generateCompatibilitySection(analysis));
            sections.push('');
        }

        // Code Quality
        if (analysis.codeQualityAnalysis) {
            sections.push(this.generateCodeQualitySection(analysis));
            sections.push('');
        }

        // Compliance & Licensing
        if (analysis.complianceAnalysis) {
            sections.push(this.generateComplianceSection(analysis));
            sections.push('');
        }

        // Metadata & Business Context
        if (analysis.metadataAnalysis) {
            sections.push(this.generateMetadataSection(analysis));
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate header
     */
    private static generateHeader(analysis: AnalysisResult): string {
        const date = new Date(analysis.timestamp).toLocaleString();

        return `# Technical Documentation: ${analysis.title}

**URL:** ${analysis.url}  
**Generated:** ${date}  
**Generator:** DevDocs Generator v1.0.0

---`;
    }

    /**
     * Generate table of contents
     */
    private static generateTOC(): string {
        return `## Table of Contents

1. [Overview](#overview)
2. [Framework & Technologies](#framework--technologies)
3. [DOM Structure](#dom-structure)
4. [API Endpoints](#api-endpoints)
5. [Assets & Resources](#assets--resources)
6. [Routing](#routing)
7. [State Management](#state-management)
8. [Security](#security)
9. [Performance](#performance)
10. [Performance Profile](#performance-profile)
11. [Build & Deployment](#build--deployment)
12. [Testing & Coverage](#testing--coverage)
13. [Error Handling & Logging](#error-handling--logging)
14. [Third-Party Services](#third-party-services)
15. [Accessibility](#accessibility)
16. [Internationalization](#internationalization)
17. [Browser Compatibility](#browser-compatibility)
18. [Code Quality](#code-quality)
19. [Compliance & Licensing](#compliance--licensing)
20. [Metadata & Business Context](#metadata--business-context)`;
    }

    /**
     * Generate overview section
     */
    private static generateOverview(analysis: AnalysisResult): string {
        return `## Overview

**Page Title:** ${analysis.title}  
**URL:** ${analysis.url}  
**Primary Framework:** ${analysis.framework.primary || 'None detected'}  
**Routing Type:** ${analysis.routing.type.toUpperCase()}  
**HTTPS:** ${analysis.security.https ? '✅ Yes' : '❌ No'}  
**Total DOM Nodes:** ${analysis.dom.totalNodes}  
**Total API Endpoints:** ${analysis.network.apiEndpoints.length}`;
    }

    /**
     * Generate framework section
     */
    private static generateFrameworkSection(analysis: AnalysisResult): string {
        const { framework } = analysis;
        let content = `## Framework & Technologies

### Detected Frameworks

${framework.detected.length > 0 ? framework.detected.map(f => `- ${f}`).join('\n') : 'No frameworks detected'}

### Libraries

${framework.libraries.length > 0 ? this.generateLibrariesTable(framework.libraries) : 'No libraries detected'}

${framework.buildTool ? `### Build Tool\n\n${framework.buildTool}` : ''}`;

        return content;
    }

    /**
     * Generate libraries table
     */
    private static generateLibrariesTable(libraries: any[]): string {
        let table = `| Library | Version | Purpose |\n|---------|---------|---------|`;

        for (const lib of libraries) {
            table += `\n| ${lib.name} | ${lib.version || 'N/A'} | ${lib.purpose} |`;
        }

        return table;
    }

    /**
     * Generate DOM section
     */
    private static generateDOMSection(analysis: AnalysisResult): string {
        const { dom } = analysis;

        return `## DOM Structure

### Statistics

- **Total Nodes:** ${dom.totalNodes}
- **Maximum Depth:** ${dom.depth}
- **Semantic Elements:** ${dom.semanticElements.length}
- **Forms:** ${dom.forms.length}

### Semantic HTML Usage

${dom.semanticElements.length > 0 ? this.generateSemanticTable(dom.semanticElements) : 'No semantic elements found'}

### Heading Structure

${dom.headings.length > 0 ? this.generateHeadingsList(dom.headings) : 'No headings found'}

### Accessibility

- **ARIA Labels:** ${dom.accessibility.ariaLabels}
- **Alt Texts:** ${dom.accessibility.altTexts}
- **Landmarks:** ${dom.accessibility.landmarks}

${dom.accessibility.issues.length > 0 ? `\n**Issues:**\n${dom.accessibility.issues.map(i => `- ${i}`).join('\n')}` : ''}`;
    }

    /**
     * Generate semantic elements table
     */
    private static generateSemanticTable(elements: any[]): string {
        let table = `| Element | Count | Usage |\n|---------|-------|-------|`;

        for (const el of elements) {
            table += `\n| \`<${el.tag}>\` | ${el.count} | ${el.usage} |`;
        }

        return table;
    }

    /**
     * Generate headings list
     */
    private static generateHeadingsList(headings: any[]): string {
        return headings.slice(0, 20).map(h => {
            const indent = '  '.repeat(h.level - 1);
            return `${indent}- H${h.level}: ${h.text}`;
        }).join('\n') + (headings.length > 20 ? '\n\n*...and more*' : '');
    }

    /**
     * Generate network section
     */
    private static generateNetworkSection(analysis: AnalysisResult): string {
        const { network } = analysis;

        // Ensure arrays are actually arrays (defensive programming)
        const authMethods = Array.isArray(network.authMethods) ? network.authMethods : [];
        const apiEndpoints = Array.isArray(network.apiEndpoints) ? network.apiEndpoints : [];
        const graphqlQueries = Array.isArray(network.graphqlQueries) ? network.graphqlQueries : [];
        const websockets = Array.isArray(network.websockets) ? network.websockets : [];

        return `## API Endpoints

### Summary

- **Total Requests:** ${network.totalRequests || 0}
- **API Endpoints:** ${apiEndpoints.length}
- **GraphQL Queries:** ${graphqlQueries.length}
- **WebSocket Connections:** ${websockets.length}

### Authentication Methods

${authMethods.length > 0 ? authMethods.map(a => `- **${a.type}:** ${a.details}`).join('\n') : 'No authentication detected'}

### Endpoints

${apiEndpoints.length > 0 ? this.generateEndpointsTable(apiEndpoints) : 'No API endpoints detected'}

${graphqlQueries.length > 0 ? `\n### GraphQL Queries\n\n${this.generateGraphQLSection(graphqlQueries)}` : ''}

${websockets.length > 0 ? `\n### WebSocket Connections\n\n${websockets.map(ws => `- ${ws.url}`).join('\n')}` : ''}`;
    }

    /**
     * Generate endpoints table
     */
    private static generateEndpointsTable(endpoints: any[]): string {
        let table = `| Method | URL | Response Type | Frequency |\n|--------|-----|---------------|-----------|`;

        for (const ep of endpoints.slice(0, 50)) {
            table += `\n| ${ep.method} | \`${ep.url}\` | ${ep.responseType} | ${ep.frequency} |`;
        }

        if (endpoints.length > 50) {
            table += `\n\n*Showing first 50 of ${endpoints.length} endpoints*`;
        }

        return table;
    }

    /**
     * Generate GraphQL section
     */
    private static generateGraphQLSection(queries: any[]): string {
        return queries.slice(0, 10).map((q, i) => {
            return `#### Query ${i + 1} (${q.operationType})

\`\`\`graphql
${q.query}
\`\`\``;
        }).join('\n\n') + (queries.length > 10 ? '\n\n*...and more*' : '');
    }

    /**
     * Generate assets section
     */
    private static generateAssetsSection(analysis: AnalysisResult): string {
        const { assets } = analysis;

        return `## Assets & Resources

### Summary

- **Images:** ${assets.images.length}
- **Stylesheets:** ${assets.stylesheets.length}
- **Scripts:** ${assets.scripts.length}
- **Fonts:** ${assets.fonts.length}
- **Total Size:** ${this.formatBytes(assets.totalSize)}

### Third-Party Resources

${assets.thirdParty.length > 0 ? this.generateThirdPartyTable(assets.thirdParty) : 'No third-party resources detected'}`;
    }

    /**
     * Generate third-party table
     */
    private static generateThirdPartyTable(thirdParty: any[]): string {
        let table = `| Domain | Purpose | Resources |\n|--------|---------|-----------|`;

        for (const tp of thirdParty) {
            table += `\n| ${tp.domain} | ${tp.purpose} | ${tp.resources.length} |`;
        }

        return table;
    }

    /**
     * Generate routing section
     */
    private static generateRoutingSection(analysis: AnalysisResult): string {
        const { routing } = analysis;

        return `## Routing

**Type:** ${routing.type.toUpperCase()}  
**Navigation Pattern:** ${routing.navigationPattern}  
**Total Routes:** ${routing.routes.length}

### Routes

${routing.routes.length > 0 ? routing.routes.slice(0, 30).map(r => `- \`${r.path}\`${r.component ? ` → ${r.component}` : ''}`).join('\n') : 'No routes detected'}

${routing.routes.length > 30 ? `\n*Showing first 30 of ${routing.routes.length} routes*` : ''}`;
    }

    /**
     * Generate state section
     */
    private static generateStateSection(analysis: AnalysisResult): string {
        const { state } = analysis;

        return `## State Management

**Library:** ${state.stateManagement || 'None detected'}  
**Global State:** ${state.globalState ? 'Yes' : 'No'}  
**Stores:** ${state.stores.length}

${state.stores.length > 0 ? `\n### Stores\n\n${state.stores.map(s => `#### ${s.name} (${s.type})\n\nProperties:\n${s.properties.map(p => `- ${p}`).join('\n')}`).join('\n\n')}` : ''}`;
    }

    /**
     * Generate security section
     */
    private static generateSecuritySection(analysis: AnalysisResult): string {
        const { security } = analysis;

        return `## Security

**HTTPS:** ${security.https ? '✅ Enabled' : '❌ Disabled'}  
**Content Security Policy:** ${security.csp ? '✅ Present' : '❌ Not detected'}  
**Security Headers:** ${security.headers.length}  
**Vulnerabilities:** ${security.vulnerabilities.length}

${security.vulnerabilities.length > 0 ? `\n### Vulnerabilities\n\n${this.generateVulnerabilitiesTable(security.vulnerabilities)}` : ''}

${security.cookies.length > 0 ? `\n### Cookies\n\n${security.cookies.length} cookies detected` : ''}`;
    }

    /**
     * Generate vulnerabilities table
     */
    private static generateVulnerabilitiesTable(vulnerabilities: any[]): string {
        let table = `| Type | Severity | Description |\n|------|----------|-------------|`;

        for (const vuln of vulnerabilities) {
            const severity = vuln.severity.toUpperCase();
            const emoji = severity === 'CRITICAL' ? '🔴' : severity === 'HIGH' ? '🟠' : severity === 'MEDIUM' ? '🟡' : '🟢';
            table += `\n| ${vuln.type} | ${emoji} ${severity} | ${vuln.description} |`;
        }

        return table;
    }

    /**
     * Generate performance section
     */
    private static generatePerformanceSection(analysis: AnalysisResult): string {
        const { performance } = analysis;

        return `## Performance

- **Load Time:** ${this.formatMs(performance.loadTime)}
- **DOM Content Loaded:** ${this.formatMs(performance.domContentLoaded)}
- **First Paint:** ${performance.firstPaint ? this.formatMs(performance.firstPaint) : 'N/A'}
- **First Contentful Paint:** ${performance.firstContentfulPaint ? this.formatMs(performance.firstContentfulPaint) : 'N/A'}
- **Largest Contentful Paint:** ${performance.largestContentfulPaint ? this.formatMs(performance.largestContentfulPaint) : 'N/A'}
- **Total Resources:** ${performance.totalResources}
- **Total Size:** ${this.formatBytes(performance.totalSize)}`;
    }

    /**
     * Format bytes to human-readable
     */
    private static formatBytes(bytes: number): string {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Format milliseconds
     */
    private static formatMs(ms: number): string {
        if (ms < 1000) return `${ms.toFixed(0)}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    }

    /**
     * Generate third-party services section
     */
    private static generateThirdPartySection(analysis: AnalysisResult): string {
        if (!analysis.thirdParty || analysis.thirdParty.total === 0) {
            return '';
        }

        const sections: string[] = [];
        sections.push('## Third-Party Services');
        sections.push('');
        sections.push(`**Total Services Detected:** ${analysis.thirdParty.total}`);
        sections.push('');

        // Analytics
        if (analysis.thirdParty.analytics.length > 0) {
            sections.push('### Analytics & Tracking');
            sections.push('');
            analysis.thirdParty.analytics.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Advertising
        if (analysis.thirdParty.advertising.length > 0) {
            sections.push('### Advertising');
            sections.push('');
            analysis.thirdParty.advertising.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // CDN
        if (analysis.thirdParty.cdn.length > 0) {
            sections.push('### Content Delivery Networks (CDN)');
            sections.push('');
            analysis.thirdParty.cdn.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Chat
        if (analysis.thirdParty.chat.length > 0) {
            sections.push('### Chat & Customer Support');
            sections.push('');
            analysis.thirdParty.chat.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Payments
        if (analysis.thirdParty.payments.length > 0) {
            sections.push('### Payment Processing');
            sections.push('');
            analysis.thirdParty.payments.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Email
        if (analysis.thirdParty.email.length > 0) {
            sections.push('### Email Services');
            sections.push('');
            analysis.thirdParty.email.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Error Tracking
        if (analysis.thirdParty.errorTracking.length > 0) {
            sections.push('### Error Tracking & Monitoring');
            sections.push('');
            analysis.thirdParty.errorTracking.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Hosting
        if (analysis.thirdParty.hosting.length > 0) {
            sections.push('### Hosting & Infrastructure');
            sections.push('');
            analysis.thirdParty.hosting.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Fonts
        if (analysis.thirdParty.fonts.length > 0) {
            sections.push('### Fonts & Icons');
            sections.push('');
            analysis.thirdParty.fonts.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Video Players
        if (analysis.thirdParty.videoPlayers.length > 0) {
            sections.push('### Video Players');
            sections.push('');
            analysis.thirdParty.videoPlayers.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Maps
        if (analysis.thirdParty.maps.length > 0) {
            sections.push('### Maps & Location');
            sections.push('');
            analysis.thirdParty.maps.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Social
        if (analysis.thirdParty.social.length > 0) {
            sections.push('### Social Media');
            sections.push('');
            analysis.thirdParty.social.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // SEO
        if (analysis.thirdParty.seo.length > 0) {
            sections.push('### SEO & Structured Data');
            sections.push('');
            analysis.thirdParty.seo.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Security
        if (analysis.thirdParty.security.length > 0) {
            sections.push('### Security Services');
            sections.push('');
            analysis.thirdParty.security.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        // Performance
        if (analysis.thirdParty.performance.length > 0) {
            sections.push('### Performance Monitoring');
            sections.push('');
            analysis.thirdParty.performance.forEach(service => {
                sections.push(`- **${service.name}** - ${service.purpose}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Performance Profile section (Core Web Vitals)
     */
    private static generatePerformanceProfileSection(analysis: AnalysisResult): string {
        const profile = analysis.performanceProfile!;
        const sections: string[] = [];

        sections.push('## Performance Profile');
        sections.push('');
        sections.push(`**Performance Score:** ${profile.performanceScore}/100 (Grade: ${profile.grade})`);
        sections.push('');

        // Core Web Vitals
        sections.push('### Core Web Vitals');
        sections.push('');
        sections.push('| Metric | Value | Status |');
        sections.push('|--------|-------|--------|');

        const lcp = profile.coreWebVitals.lcp;
        const lcpStatus = lcp ? (lcp < 2500 ? '✅ Good' : lcp < 4000 ? '🟡 Needs Improvement' : '❌ Poor') : 'N/A';
        sections.push(`| LCP (Largest Contentful Paint) | ${lcp ? lcp + 'ms' : 'N/A'} | ${lcpStatus} |`);

        const fid = profile.coreWebVitals.fid;
        const fidStatus = fid ? (fid < 100 ? '✅ Good' : fid < 300 ? '🟡 Needs Improvement' : '❌ Poor') : 'N/A';
        sections.push(`| FID (First Input Delay) | ${fid ? fid + 'ms' : 'N/A'} | ${fidStatus} |`);

        const cls = profile.coreWebVitals.cls;
        const clsStatus = cls !== null ? (cls < 0.1 ? '✅ Good' : cls < 0.25 ? '🟡 Needs Improvement' : '❌ Poor') : 'N/A';
        sections.push(`| CLS (Cumulative Layout Shift) | ${cls !== null ? cls.toFixed(3) : 'N/A'} | ${clsStatus} |`);

        const ttfb = profile.coreWebVitals.ttfb;
        const ttfbStatus = ttfb ? (ttfb < 600 ? '✅ Good' : ttfb < 1000 ? '🟡 Needs Improvement' : '❌ Poor') : 'N/A';
        sections.push(`| TTFB (Time to First Byte) | ${ttfb ? ttfb + 'ms' : 'N/A'} | ${ttfbStatus} |`);
        sections.push('');

        // Bottlenecks
        if (profile.bottlenecks.length > 0) {
            sections.push('### Performance Bottlenecks');
            sections.push('');
            profile.bottlenecks.forEach(bottleneck => {
                const icon = bottleneck.severity === 'critical' ? '🔴' : bottleneck.severity === 'high' ? '🟠' : bottleneck.severity === 'medium' ? '🟡' : '🟢';
                sections.push(`- ${icon} **${bottleneck.description}**`);
                sections.push(`  - *Recommendation:* ${bottleneck.recommendation}`);
            });
            sections.push('');
        }

        // Recommendations
        if (profile.recommendations.length > 0) {
            sections.push('### Optimization Recommendations');
            sections.push('');
            profile.recommendations.forEach(rec => {
                sections.push(`- ${rec}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Build & Deployment section
     */
    private static generateBuildSection(analysis: AnalysisResult): string {
        const build = analysis.buildAnalysis!;
        const sections: string[] = [];

        sections.push('## Build & Deployment');
        sections.push('');

        // Build Configuration
        sections.push('### Build Configuration');
        sections.push('');
        sections.push('| Component | Detected |');
        sections.push('|-----------|----------|');
        sections.push(`| Build Tool | ${build.buildTool || 'Not detected'} |`);
        sections.push(`| Bundler | ${build.bundler || 'Not detected'} |`);
        sections.push(`| Package Manager | ${build.packageManager || 'Not detected'} |`);
        sections.push(`| Environment | ${build.environment.charAt(0).toUpperCase() + build.environment.slice(1)} |`);
        sections.push('');

        // CI/CD
        if (build.cicd.length > 0) {
            sections.push('### CI/CD Systems');
            sections.push('');
            build.cicd.forEach(system => {
                sections.push(`- ${system}`);
            });
            sections.push('');
        }

        // Deployment
        if (build.deployment.length > 0) {
            sections.push('### Deployment Platforms');
            sections.push('');
            build.deployment.forEach(platform => {
                sections.push(`- ${platform}`);
            });
            sections.push('');
        }

        // Build Indicators
        if (build.buildIndicators.length > 0) {
            sections.push('### Build Indicators');
            sections.push('');
            build.buildIndicators.forEach(indicator => {
                const confidence = indicator.confidence === 'high' ? '✅' : indicator.confidence === 'medium' ? '🟡' : '🟢';
                sections.push(`- ${confidence} **${indicator.name}** - ${indicator.evidence}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Testing & Coverage section
     */
    private static generateTestingSection(analysis: AnalysisResult): string {
        const testing = analysis.testingAnalysis!;
        const sections: string[] = [];

        sections.push('## Testing & Coverage');
        sections.push('');

        if (!testing.hasTests && testing.testFrameworks.length === 0 && testing.e2eTools.length === 0) {
            sections.push('No testing frameworks detected.');
            return sections.join('\n');
        }

        // Test Frameworks
        if (testing.testFrameworks.length > 0) {
            sections.push('### Test Frameworks');
            sections.push('');
            testing.testFrameworks.forEach(framework => {
                sections.push(`- ${framework}`);
            });
            sections.push('');
        }

        // E2E Tools
        if (testing.e2eTools.length > 0) {
            sections.push('### End-to-End Testing');
            sections.push('');
            testing.e2eTools.forEach(tool => {
                sections.push(`- ${tool}`);
            });
            sections.push('');
        }

        // Coverage Tools
        if (testing.coverageTools.length > 0) {
            sections.push('### Code Coverage');
            sections.push('');
            testing.coverageTools.forEach(tool => {
                sections.push(`- ${tool}`);
            });
            sections.push('');
        }

        // Test Indicators
        if (testing.testIndicators.length > 0) {
            sections.push('### Testing Indicators');
            sections.push('');
            testing.testIndicators.forEach(indicator => {
                const confidence = indicator.confidence === 'high' ? '✅' : indicator.confidence === 'medium' ? '🟡' : '🟢';
                sections.push(`- ${confidence} **${indicator.name}** - ${indicator.evidence}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Error Handling & Logging section
     */
    private static generateErrorSection(analysis: AnalysisResult): string {
        const error = analysis.errorAnalysis!;
        const sections: string[] = [];

        sections.push('## Error Handling & Logging');
        sections.push('');

        if (error.errorTracking.length === 0 && error.loggingLibraries.length === 0 && !error.errorBoundaries) {
            sections.push('No error tracking or logging services detected.');
            return sections.join('\n');
        }

        // Error Tracking
        if (error.errorTracking.length > 0) {
            sections.push('### Error Tracking Services');
            sections.push('');
            error.errorTracking.forEach(service => {
                sections.push(`- ${service}`);
            });
            sections.push('');
        }

        // Logging Libraries
        if (error.loggingLibraries.length > 0) {
            sections.push('### Logging Libraries');
            sections.push('');
            error.loggingLibraries.forEach(lib => {
                sections.push(`- ${lib}`);
            });
            sections.push('');
        }

        // Error Boundaries
        if (error.errorBoundaries) {
            sections.push('### Error Boundaries');
            sections.push('');
            sections.push('✅ React error boundaries detected');
            sections.push('');
        }

        // Error Indicators
        if (error.errorIndicators.length > 0) {
            sections.push('### Error Handling Indicators');
            sections.push('');
            error.errorIndicators.forEach(indicator => {
                const confidence = indicator.confidence === 'high' ? '✅' : indicator.confidence === 'medium' ? '🟡' : '🟢';
                sections.push(`- ${confidence} **${indicator.name}** - ${indicator.evidence}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Accessibility section
     */
    private static generateAccessibilitySection(analysis: AnalysisResult): string {
        const accessibility = analysis.accessibilityAnalysis!;
        const sections: string[] = [];

        sections.push('## Accessibility');
        sections.push('');
        sections.push(`**WCAG Level:** ${accessibility.wcagLevel}`);
        sections.push(`**Accessibility Score:** ${accessibility.score}/100`);
        sections.push('');

        if (accessibility.issues.length > 0) {
            sections.push('### Issues');
            sections.push('');
            accessibility.issues.slice(0, 10).forEach((issue: any) => {
                const severity = issue.type === 'critical' ? '🔴' : issue.type === 'serious' ? '🟠' : issue.type === 'moderate' ? '🟡' : '🟢';
                sections.push(`- ${severity} **${issue.wcagCriterion}**: ${issue.description}`);
                sections.push(`  - *Recommendation:* ${issue.recommendation}`);
            });
            sections.push('');
        }

        if (accessibility.formAccessibility.totalInputs > 0) {
            sections.push('### Form Accessibility');
            sections.push('');
            sections.push(`- Total Inputs: ${accessibility.formAccessibility.totalInputs}`);
            sections.push(`- With Labels: ${accessibility.formAccessibility.inputsWithLabels}`);
            sections.push(`- Without Labels: ${accessibility.formAccessibility.inputsWithoutLabels}`);
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Internationalization section
     */
    private static generateI18nSection(analysis: AnalysisResult): string {
        const i18n = analysis.i18nAnalysis!;
        const sections: string[] = [];

        sections.push('## Internationalization');
        sections.push('');

        if (!i18n.hasI18n) {
            sections.push('No internationalization detected.');
            return sections.join('\n');
        }

        if (i18n.frameworks.length > 0) {
            sections.push('### i18n Frameworks');
            sections.push('');
            i18n.frameworks.forEach((framework: string) => {
                sections.push(`- ${framework}`);
            });
            sections.push('');
        }

        if (i18n.detectedLanguages.length > 0) {
            sections.push('### Supported Languages');
            sections.push('');
            sections.push(i18n.detectedLanguages.join(', '));
            sections.push('');
        }

        if (i18n.defaultLanguage) {
            sections.push(`**Default Language:** ${i18n.defaultLanguage}`);
            sections.push('');
        }

        if (i18n.hasRtlSupport) {
            sections.push('✅ RTL (Right-to-Left) support detected');
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Browser Compatibility section
     */
    private static generateCompatibilitySection(analysis: AnalysisResult): string {
        const compat = analysis.compatibilityAnalysis!;
        const sections: string[] = [];

        sections.push('## Browser Compatibility');
        sections.push('');

        if (compat.polyfills.length > 0) {
            sections.push('### Polyfills');
            sections.push('');
            compat.polyfills.forEach((polyfill: string) => {
                sections.push(`- ${polyfill}`);
            });
            sections.push('');
        }

        if (compat.transpilers.length > 0) {
            sections.push('### Transpilers');
            sections.push('');
            compat.transpilers.forEach((transpiler: string) => {
                sections.push(`- ${transpiler}`);
            });
            sections.push('');
        }

        sections.push(`**Mobile Responsive:** ${compat.mobileResponsive ? '✅ Yes' : '❌ No'}`);
        sections.push('');

        if (compat.vendorPrefixes.length > 0) {
            sections.push('### Vendor Prefixes');
            sections.push('');
            compat.vendorPrefixes.slice(0, 5).forEach((vp: any) => {
                sections.push(`- ${vp.property}: ${vp.prefixes.join(', ')}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Code Quality section
     */
    private static generateCodeQualitySection(analysis: AnalysisResult): string {
        const quality = analysis.codeQualityAnalysis!;
        const sections: string[] = [];

        sections.push('## Code Quality');
        sections.push('');

        if (quality.linters.length > 0) {
            sections.push('### Linters');
            sections.push('');
            quality.linters.forEach((linter: string) => {
                sections.push(`- ${linter}`);
            });
            sections.push('');
        }

        if (quality.formatters.length > 0) {
            sections.push('### Formatters');
            sections.push('');
            quality.formatters.forEach((formatter: string) => {
                sections.push(`- ${formatter}`);
            });
            sections.push('');
        }

        if (quality.typeChecking.length > 0) {
            sections.push('### Type Checking');
            sections.push('');
            quality.typeChecking.forEach((checker: string) => {
                sections.push(`- ${checker}`);
            });
            sections.push('');
        }

        sections.push(`**Minification:** ${quality.hasMinification ? '✅ Yes' : '❌ No'}`);
        sections.push(`**Source Maps:** ${quality.hasSourceMaps ? '✅ Yes' : '❌ No'}`);
        sections.push('');

        return sections.join('\n');
    }

    /**
     * Generate Compliance & Licensing section
     */
    private static generateComplianceSection(analysis: AnalysisResult): string {
        const compliance = analysis.complianceAnalysis!;
        const sections: string[] = [];

        sections.push('## Compliance & Licensing');
        sections.push('');

        sections.push('### GDPR Compliance');
        sections.push('');
        sections.push(`**Score:** ${compliance.gdprCompliance.complianceScore}/100`);
        sections.push(`- Cookie Consent: ${compliance.gdprCompliance.hasCookieConsent ? '✅' : '❌'}`);
        sections.push(`- Privacy Policy: ${compliance.gdprCompliance.hasPrivacyPolicy ? '✅' : '❌'}`);
        sections.push(`- Data Processing Notice: ${compliance.gdprCompliance.hasDataProcessingNotice ? '✅' : '❌'}`);
        sections.push('');

        sections.push('### CCPA Compliance');
        sections.push('');
        sections.push(`**Score:** ${compliance.ccpaCompliance.complianceScore}/100`);
        sections.push(`- Do Not Sell: ${compliance.ccpaCompliance.hasDoNotSell ? '✅' : '❌'}`);
        sections.push(`- Privacy Rights: ${compliance.ccpaCompliance.hasPrivacyRights ? '✅' : '❌'}`);
        sections.push('');

        if (compliance.cookieConsent.detected) {
            sections.push('### Cookie Consent');
            sections.push('');
            sections.push(`**Provider:** ${compliance.cookieConsent.provider || 'Unknown'}`);
            if (compliance.cookieConsent.categories.length > 0) {
                sections.push(`**Categories:** ${compliance.cookieConsent.categories.join(', ')}`);
            }
            sections.push('');
        }

        return sections.join('\n');
    }

    /**
     * Generate Metadata & Business Context section
     */
    private static generateMetadataSection(analysis: AnalysisResult): string {
        const metadata = analysis.metadataAnalysis!;
        const sections: string[] = [];

        sections.push('## Metadata & Business Context');
        sections.push('');

        if (metadata.projectInfo.description) {
            sections.push('### Project Description');
            sections.push('');
            sections.push(metadata.projectInfo.description);
            sections.push('');
        }

        if (metadata.organization.name) {
            sections.push('### Organization');
            sections.push('');
            sections.push(`**Name:** ${metadata.organization.name}`);
            if (metadata.organization.contactEmail) {
                sections.push(`**Email:** ${metadata.organization.contactEmail}`);
            }
            if (metadata.organization.contactPhone) {
                sections.push(`**Phone:** ${metadata.organization.contactPhone}`);
            }
            sections.push('');
        }

        if (metadata.businessContext.purpose) {
            sections.push('### Business Purpose');
            sections.push('');
            sections.push(metadata.businessContext.purpose);
            sections.push('');
        }

        if (metadata.businessContext.targetAudience.length > 0) {
            sections.push('### Target Audience');
            sections.push('');
            sections.push(metadata.businessContext.targetAudience.join(', '));
            sections.push('');
        }

        const socialLinks = Object.entries(metadata.socialMedia).filter(([_, url]) => url);
        if (socialLinks.length > 0) {
            sections.push('### Social Media');
            sections.push('');
            socialLinks.forEach(([platform, url]) => {
                sections.push(`- **${platform.charAt(0).toUpperCase() + platform.slice(1)}:** ${url}`);
            });
            sections.push('');
        }

        return sections.join('\n');
    }
}

export default MarkdownGenerator;
