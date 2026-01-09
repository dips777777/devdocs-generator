import { AnalysisResult } from '../types';
import { jsPDF } from 'jspdf';

/**
 * Generates PDF documentation from analysis results
 */
class PDFGenerator {
    /**
     * Generate PDF documentation
     */
    static async generate(analysis: AnalysisResult): Promise<Blob> {
        const doc = new jsPDF();
        let yPosition = 20;
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.width;
        const margin = 15;
        const maxWidth = pageWidth - (margin * 2);
        const lineHeight = 6;

        // Helper to add new page if needed
        const checkPageBreak = (neededSpace = lineHeight) => {
            if (yPosition + neededSpace > pageHeight - margin) {
                doc.addPage();
                yPosition = margin;
                return true;
            }
            return false;
        };

        // Helper to add wrapped text
        const addText = (text: string, fontSize = 10, indent = 0) => {
            doc.setFontSize(fontSize);
            const lines = doc.splitTextToSize(text, maxWidth - indent);
            for (const line of lines) {
                checkPageBreak();
                doc.text(line, margin + indent, yPosition);
                yPosition += lineHeight;
            }
        };

        // Helper to add section header
        const addSection = (title: string) => {
            checkPageBreak(lineHeight * 2);
            yPosition += lineHeight;
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(title, margin, yPosition);
            doc.setFont('helvetica', 'normal');
            yPosition += lineHeight * 1.5;
        };

        // Title
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        addText('Technical Documentation', 18);
        doc.setFont('helvetica', 'normal');
        yPosition += lineHeight;

        // Page title
        doc.setFontSize(14);
        const titleLines = doc.splitTextToSize(analysis.title, maxWidth);
        for (const line of titleLines) {
            checkPageBreak();
            doc.text(line, margin, yPosition);
            yPosition += lineHeight;
        }
        yPosition += lineHeight;

        // Metadata
        doc.setFontSize(9);
        doc.setTextColor(100);
        addText(`URL: ${analysis.url}`, 9);
        addText(`Generated: ${new Date(analysis.timestamp).toLocaleString()}`, 9);
        doc.setTextColor(0);
        yPosition += lineHeight;

        // Overview
        addSection('Overview');
        doc.setFontSize(10);
        const overviewLines = [
            `Primary Framework: ${analysis.framework.primary || 'None detected'}`,
            `Routing Type: ${analysis.routing.type.toUpperCase()}`,
            `HTTPS: ${analysis.security.https ? 'Yes' : 'No'}`,
            `Total DOM Nodes: ${analysis.dom.totalNodes}`,
            `API Endpoints: ${analysis.network.apiEndpoints.length}`
        ];

        for (const line of overviewLines) {
            addText(line, 10);
        }

        // Frameworks
        addSection('Frameworks & Technologies');
        if (analysis.framework.detected.length > 0) {
            for (const fw of analysis.framework.detected) {
                addText(`• ${fw}`, 10, 5);
            }
        } else {
            addText('No frameworks detected', 10, 5);
        }

        // Libraries (Moved to match TOC #2)
        if (analysis.framework.libraries && analysis.framework.libraries.length > 0) {
            addSection('Libraries');
            for (const lib of analysis.framework.libraries) {
                const libText = lib.version
                    ? `• ${lib.name} ${lib.version} - ${lib.purpose}`
                    : `• ${lib.name} - ${lib.purpose}`;
                addText(libText, 9, 5);
            }
        }

        // DOM Structure (Moved to match TOC #3)
        addSection('DOM Structure');
        addText('Statistics:', 11);
        addText(`• Total Nodes: ${analysis.dom.totalNodes}`, 10, 5);
        addText(`• Maximum Depth: ${analysis.dom.depth}`, 10, 5);
        addText(`• Semantic Elements: ${analysis.dom.semanticElements.length}`, 10, 5);
        addText(`• Forms: ${analysis.dom.forms.length}`, 10, 5);

        if (analysis.dom.headings.length > 0) {
            yPosition += lineHeight / 2;
            addText('Heading Structure (Top 5):', 11);
            for (const heading of analysis.dom.headings.slice(0, 5)) {
                addText(`• H${heading.level}: ${heading.text}`, 9, 5);
            }
        }

        if (analysis.dom.accessibility) {
            yPosition += lineHeight / 2;
            addText('Accessibility:', 11);
            addText(`• ARIA Labels: ${analysis.dom.accessibility.ariaLabels}`, 10, 5);
            addText(`• Alt Texts: ${analysis.dom.accessibility.altTexts}`, 10, 5);
            addText(`• Landmarks: ${analysis.dom.accessibility.landmarks}`, 10, 5);
        }

        // API Endpoints & Auth
        addSection('API Endpoints');
        addText('Summary:', 11);
        addText(`• Total Requests: ${analysis.network.totalRequests}`, 10, 5);
        addText(`• API Endpoints: ${analysis.network.apiEndpoints.length}`, 10, 5);
        addText(`• GraphQL Queries: ${analysis.network.graphqlQueries.length}`, 10, 5);
        addText(`• WebSocket Connections: ${analysis.network.websockets.length}`, 10, 5);
        yPosition += lineHeight / 2;

        addText('Authentication Methods:', 11);
        if (analysis.network.authMethods.length > 0) {
            for (const auth of analysis.network.authMethods) {
                addText(`• ${auth.type}: ${auth.details}`, 10, 5);
            }
        } else {
            addText('No authentication detected', 10, 5);
        }
        yPosition += lineHeight / 2;

        addText('Endpoints:', 11);
        const topEndpoints = analysis.network.apiEndpoints.slice(0, 10);
        for (const endpoint of topEndpoints) {
            const endpointText = `${endpoint.method} ${endpoint.url}`;
            const fontSize = endpointText.length > 60 ? 7 : 8;
            addText(endpointText, fontSize, 5);
        }

        // Assets & Resources
        addSection('Assets & Resources');
        addText('Summary:', 11);
        addText(`• Images: ${analysis.assets.images.length}`, 10, 5);
        addText(`• Stylesheets: ${analysis.assets.stylesheets.length}`, 10, 5);
        addText(`• Scripts: ${analysis.assets.scripts.length}`, 10, 5);
        addText(`• Fonts: ${analysis.assets.fonts.length}`, 10, 5);
        addText(`• Total Size: ${this.formatBytes(analysis.assets.totalSize)}`, 10, 5);
        yPosition += lineHeight / 2;

        if (analysis.assets.thirdParty.length > 0) {
            addText('Third-Party Resources:', 11);
            for (const resource of analysis.assets.thirdParty) {
                addText(`• ${resource.domain} - ${resource.purpose} (${resource.resources.length} resources)`, 9, 5);
            }
        }

        // Routing
        addSection('Routing');
        addText(`Type: ${analysis.routing.type.toUpperCase()}`, 10);
        addText(`Navigation Pattern: ${analysis.routing.navigationPattern}`, 10);
        addText(`Total Routes: ${analysis.routing.routes.length}`, 10);
        yPosition += lineHeight / 2;

        // Show some routes
        const topRoutes = analysis.routing.routes.slice(0, 15);
        for (const route of topRoutes) {
            addText(`• ${route.path}`, 8, 5);
        }
        if (analysis.routing.routes.length > 15) {
            addText(`...and ${analysis.routing.routes.length - 15} more routes`, 8, 5);
        }

        // Libraries
        if (analysis.framework.libraries && analysis.framework.libraries.length > 0) {
            addSection('Libraries');
            for (const lib of analysis.framework.libraries) {
                const libText = lib.version
                    ? `• ${lib.name} ${lib.version} - ${lib.purpose}`
                    : `• ${lib.name} - ${lib.purpose}`;
                addText(libText, 9, 5);
            }
        }

        // DOM Structure (Enhanced)
        addSection('DOM Structure');
        addText('Statistics:', 11);
        addText(`• Total Nodes: ${analysis.dom.totalNodes}`, 10, 5);
        addText(`• Maximum Depth: ${analysis.dom.depth}`, 10, 5);
        addText(`• Semantic Elements: ${analysis.dom.semanticElements.length}`, 10, 5);
        addText(`• Forms: ${analysis.dom.forms.length}`, 10, 5);

        if (analysis.dom.headings.length > 0) {
            yPosition += lineHeight / 2;
            addText('Heading Structure (Top 5):', 11);
            for (const heading of analysis.dom.headings.slice(0, 5)) {
                addText(`• H${heading.level}: ${heading.text}`, 9, 5);
            }
        }

        if (analysis.dom.accessibility) {
            yPosition += lineHeight / 2;
            addText('Accessibility:', 11);
            addText(`• ARIA Labels: ${analysis.dom.accessibility.ariaLabels}`, 10, 5);
            addText(`• Alt Texts: ${analysis.dom.accessibility.altTexts}`, 10, 5);
            addText(`• Landmarks: ${analysis.dom.accessibility.landmarks}`, 10, 5);
        }



        // State Management
        addSection('State Management');
        addText(`Library: ${analysis.state.stateManagement || 'None detected'}`, 10);
        addText(`Global State: ${analysis.state.globalState ? 'Yes' : 'No'} `, 10);
        addText(`Stores: ${analysis.state.stores.length} `, 10);

        // Security
        addSection('Security');
        addText(`HTTPS: ${analysis.security.https ? 'Enabled' : 'Disabled'} `, 10);
        addText(`CSP: ${analysis.security.csp ? 'Detected' : 'Not detected'} `, 10);
        addText(`Vulnerabilities: ${analysis.security.vulnerabilities.length} `, 10);

        if (analysis.security.vulnerabilities.length > 0) {
            yPosition += lineHeight;
            for (const vuln of analysis.security.vulnerabilities.slice(0, 5)) {
                checkPageBreak(lineHeight * 2);
                addText(`• ${vuln.type}: ${vuln.description} `, 9, 5);
            }
        }

        // Performance
        addSection('Performance');
        addText(`Load Time: ${this.formatMs(analysis.performance.loadTime)}`, 10);
        addText(`DOM Content Loaded: ${this.formatMs(analysis.performance.domContentLoaded)}`, 10);
        addText(`Total Resources: ${analysis.performance.totalResources}`, 10);
        addText(`Total Size: ${this.formatBytes(analysis.performance.totalSize)}`, 10);

        // Performance Profile (Core Web Vitals)
        if (analysis.performanceProfile) {
            addSection('Performance Profile');
            addText(`Performance Score: ${analysis.performanceProfile.performanceScore}/100 (Grade: ${analysis.performanceProfile.grade})`, 10);
            yPosition += lineHeight / 2;

            addText('Core Web Vitals:', 11);
            const lcp = analysis.performanceProfile.coreWebVitals.lcp;
            const fid = analysis.performanceProfile.coreWebVitals.fid;
            const cls = analysis.performanceProfile.coreWebVitals.cls;
            const ttfb = analysis.performanceProfile.coreWebVitals.ttfb;

            addText(`LCP: ${lcp ? lcp + 'ms' : 'N/A'}`, 9, 5);
            addText(`FID: ${fid ? fid + 'ms' : 'N/A'}`, 9, 5);
            addText(`CLS: ${cls !== null ? cls.toFixed(3) : 'N/A'}`, 9, 5);
            addText(`TTFB: ${ttfb ? ttfb + 'ms' : 'N/A'}`, 9, 5);

            if (analysis.performanceProfile.bottlenecks.length > 0) {
                yPosition += lineHeight / 2;
                addText('Performance Bottlenecks:', 11);
                for (const bottleneck of analysis.performanceProfile.bottlenecks.slice(0, 5)) {
                    addText(`• ${bottleneck.description}`, 9, 5);
                }
            }
        }

        // Build & Deployment
        if (analysis.buildAnalysis) {
            addSection('Build & Deployment');
            addText(`Build Tool: ${analysis.buildAnalysis.buildTool || 'Not detected'}`, 10);
            addText(`Bundler: ${analysis.buildAnalysis.bundler || 'Not detected'}`, 10);
            addText(`Package Manager: ${analysis.buildAnalysis.packageManager || 'Not detected'}`, 10);
            addText(`Environment: ${analysis.buildAnalysis.environment}`, 10);

            if (analysis.buildAnalysis.cicd.length > 0) {
                yPosition += lineHeight / 2;
                addText('CI/CD Systems:', 11);
                for (const system of analysis.buildAnalysis.cicd) {
                    addText(`• ${system}`, 9, 5);
                }
            }

            if (analysis.buildAnalysis.deployment.length > 0) {
                yPosition += lineHeight / 2;
                addText('Deployment Platforms:', 11);
                for (const platform of analysis.buildAnalysis.deployment) {
                    addText(`• ${platform}`, 9, 5);
                }
            }
        }

        // Testing & Coverage
        if (analysis.testingAnalysis && analysis.testingAnalysis.hasTests) {
            addSection('Testing & Coverage');

            if (analysis.testingAnalysis.testFrameworks.length > 0) {
                addText('Test Frameworks:', 11);
                for (const framework of analysis.testingAnalysis.testFrameworks) {
                    addText(`• ${framework}`, 9, 5);
                }
                yPosition += lineHeight / 2;
            }

            if (analysis.testingAnalysis.e2eTools.length > 0) {
                addText('E2E Testing:', 11);
                for (const tool of analysis.testingAnalysis.e2eTools) {
                    addText(`• ${tool}`, 9, 5);
                }
                yPosition += lineHeight / 2;
            }

            if (analysis.testingAnalysis.coverageTools.length > 0) {
                addText('Coverage Tools:', 11);
                for (const tool of analysis.testingAnalysis.coverageTools) {
                    addText(`• ${tool}`, 9, 5);
                }
            }
        }

        // Error Handling & Logging
        if (analysis.errorAnalysis && (analysis.errorAnalysis.errorTracking.length > 0 || analysis.errorAnalysis.loggingLibraries.length > 0)) {
            addSection('Error Handling & Logging');

            if (analysis.errorAnalysis.errorTracking.length > 0) {
                addText('Error Tracking:', 11);
                for (const service of analysis.errorAnalysis.errorTracking) {
                    addText(`• ${service}`, 9, 5);
                }
                yPosition += lineHeight / 2;
            }

            if (analysis.errorAnalysis.loggingLibraries.length > 0) {
                addText('Logging Libraries:', 11);
                for (const lib of analysis.errorAnalysis.loggingLibraries) {
                    addText(`• ${lib}`, 9, 5);
                }
            }
        }

        // Third-Party Services
        if (analysis.thirdParty && analysis.thirdParty.total > 0) {
            addSection('Third-Party Services');
            addText(`Total Services Detected: ${analysis.thirdParty.total}`, 10);
            yPosition += lineHeight;

            const categories = [
                { name: 'Analytics & Tracking', items: analysis.thirdParty.analytics },
                { name: 'Content Delivery Networks', items: analysis.thirdParty.cdn },
                { name: 'Fonts & Icons', items: analysis.thirdParty.fonts },
                { name: 'Advertising', items: analysis.thirdParty.advertising },
                { name: 'Chat & Customer Support', items: analysis.thirdParty.chat },
                { name: 'Payment Processing', items: analysis.thirdParty.payments },
                { name: 'Email Services', items: analysis.thirdParty.email },
                { name: 'Error Tracking & Monitoring', items: analysis.thirdParty.errorTracking },
                { name: 'Hosting & Infrastructure', items: analysis.thirdParty.hosting },
                { name: 'Video Players', items: analysis.thirdParty.videoPlayers },
                { name: 'Maps & Location', items: analysis.thirdParty.maps },
                { name: 'Social Media', items: analysis.thirdParty.social },
                { name: 'SEO & Structured Data', items: analysis.thirdParty.seo },
                { name: 'Security Services', items: analysis.thirdParty.security },
                { name: 'Performance Monitoring', items: analysis.thirdParty.performance }
            ];

            for (const category of categories) {
                if (category.items.length > 0) {
                    addText(category.name + ':', 11);
                    for (const service of category.items) {
                        addText(`• ${service.name} - ${service.purpose}`, 9, 5);
                    }
                    yPosition += lineHeight / 2;
                }
            }
        }

        // Accessibility
        if (analysis.accessibilityAnalysis) {
            addSection('Accessibility');
            addText(`WCAG Level: ${analysis.accessibilityAnalysis.wcagLevel}`, 10);
            addText(`Accessibility Score: ${analysis.accessibilityAnalysis.score}/100`, 10);
            yPosition += lineHeight;

            if (analysis.accessibilityAnalysis.issues.length > 0) {
                addText('Issues:', 11);
                analysis.accessibilityAnalysis.issues.slice(0, 5).forEach((issue: any) => {
                    addText(`• ${issue.wcagCriterion}: ${issue.description}`, 9, 5);
                });
                yPosition += lineHeight / 2;
            }
        }

        // Internationalization
        if (analysis.i18nAnalysis) {
            addSection('Internationalization');
            if (analysis.i18nAnalysis.hasI18n) {
                if (analysis.i18nAnalysis.frameworks.length > 0) {
                    addText('Frameworks:', 11);
                    analysis.i18nAnalysis.frameworks.forEach((fw: string) => {
                        addText(`• ${fw}`, 9, 5);
                    });
                }
                if (analysis.i18nAnalysis.detectedLanguages.length > 0) {
                    addText(`Languages: ${analysis.i18nAnalysis.detectedLanguages.join(', ')}`, 10);
                }
                if (analysis.i18nAnalysis.hasRtlSupport) {
                    addText('RTL Support: Yes', 10);
                }
            } else {
                addText('No internationalization detected', 10);
            }
            yPosition += lineHeight;
        }

        // Browser Compatibility
        if (analysis.compatibilityAnalysis) {
            addSection('Browser Compatibility');
            if (analysis.compatibilityAnalysis.polyfills.length > 0) {
                addText('Polyfills:', 11);
                analysis.compatibilityAnalysis.polyfills.forEach((p: string) => {
                    addText(`• ${p}`, 9, 5);
                });
            }
            if (analysis.compatibilityAnalysis.transpilers.length > 0) {
                addText('Transpilers:', 11);
                analysis.compatibilityAnalysis.transpilers.forEach((t: string) => {
                    addText(`• ${t}`, 9, 5);
                });
            }
            addText(`Mobile Responsive: ${analysis.compatibilityAnalysis.mobileResponsive ? 'Yes' : 'No'}`, 10);
            yPosition += lineHeight;
        }

        // Code Quality
        if (analysis.codeQualityAnalysis) {
            addSection('Code Quality');
            if (analysis.codeQualityAnalysis.linters.length > 0) {
                addText('Linters:', 11);
                analysis.codeQualityAnalysis.linters.forEach((l: string) => {
                    addText(`• ${l}`, 9, 5);
                });
            }
            if (analysis.codeQualityAnalysis.formatters.length > 0) {
                addText('Formatters:', 11);
                analysis.codeQualityAnalysis.formatters.forEach((f: string) => {
                    addText(`• ${f}`, 9, 5);
                });
            }
            addText(`Minification: ${analysis.codeQualityAnalysis.hasMinification ? 'Yes' : 'No'}`, 10);
            addText(`Source Maps: ${analysis.codeQualityAnalysis.hasSourceMaps ? 'Yes' : 'No'}`, 10);
            yPosition += lineHeight;
        }

        // Compliance & Licensing
        if (analysis.complianceAnalysis) {
            addSection('Compliance & Licensing');
            addText('GDPR Compliance:', 11);
            addText(`Score: ${analysis.complianceAnalysis.gdprCompliance.complianceScore}/100`, 10, 5);
            addText(`Cookie Consent: ${analysis.complianceAnalysis.gdprCompliance.hasCookieConsent ? 'Yes' : 'No'}`, 10, 5);
            addText(`Privacy Policy: ${analysis.complianceAnalysis.gdprCompliance.hasPrivacyPolicy ? 'Yes' : 'No'}`, 10, 5);
            yPosition += lineHeight / 2;

            addText('CCPA Compliance:', 11);
            addText(`Score: ${analysis.complianceAnalysis.ccpaCompliance.complianceScore}/100`, 10, 5);
            addText(`Do Not Sell: ${analysis.complianceAnalysis.ccpaCompliance.hasDoNotSell ? 'Yes' : 'No'}`, 10, 5);
            yPosition += lineHeight;
        }

        // Metadata & Business Context
        if (analysis.metadataAnalysis) {
            addSection('Metadata & Business Context');
            if (analysis.metadataAnalysis.projectInfo.description) {
                addText('Description:', 11);
                addText(analysis.metadataAnalysis.projectInfo.description.substring(0, 200), 9, 5);
                yPosition += lineHeight / 2;
            }
            if (analysis.metadataAnalysis.organization.name) {
                addText(`Organization: ${analysis.metadataAnalysis.organization.name}`, 10);
            }
            if (analysis.metadataAnalysis.businessContext.targetAudience.length > 0) {
                addText(`Target Audience: ${analysis.metadataAnalysis.businessContext.targetAudience.join(', ')}`, 10);
            }
            yPosition += lineHeight;
        }

        // Footer
        const totalPages = doc.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(128);
            doc.text(`Page ${i} of ${totalPages} | DevDocs Generator v1.0.0`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        }

        return doc.output('blob');
    }

    /**
     * Format milliseconds
     */
    private static formatMs(ms: number): string {
        if (ms < 1000) return `${ms.toFixed(0)} ms`;
        return `${(ms / 1000).toFixed(2)} s`;
    }

    /**
     * Format bytes
     */
    private static formatBytes(bytes: number): string {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

export default PDFGenerator;
