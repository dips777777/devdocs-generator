/**
 * Compliance & Licensing Analyzer
 * Detects GDPR/CCPA compliance and library licenses
 */

export interface ComplianceAnalysis {
    gdprCompliance: GdprCompliance;
    ccpaCompliance: CcpaCompliance;
    cookieConsent: CookieConsent;
    privacyFeatures: PrivacyFeature[];
    detectedLicenses: License[];
}

export interface GdprCompliance {
    hasCookieConsent: boolean;
    hasPrivacyPolicy: boolean;
    hasDataProcessingNotice: boolean;
    hasUserConsent: boolean;
    complianceScore: number; // 0-100
}

export interface CcpaCompliance {
    hasDoNotSell: boolean;
    hasPrivacyRights: boolean;
    complianceScore: number; // 0-100
}

export interface CookieConsent {
    detected: boolean;
    provider: string | null;
    categories: string[];
}

export interface PrivacyFeature {
    type: 'consent' | 'policy' | 'notice' | 'rights';
    description: string;
    element?: string;
}

export interface License {
    library: string;
    license: string;
    confidence: 'high' | 'medium' | 'low';
}

class ComplianceAnalyzer {

    /**
     * Analyze compliance
     */
    static analyze(): ComplianceAnalysis {
        const gdprCompliance = this.analyzeGdprCompliance();
        const ccpaCompliance = this.analyzeCcpaCompliance();
        const cookieConsent = this.analyzeCookieConsent();
        const privacyFeatures = this.detectPrivacyFeatures();
        const detectedLicenses = this.detectLicenses();

        return {
            gdprCompliance,
            ccpaCompliance,
            cookieConsent,
            privacyFeatures,
            detectedLicenses
        };
    }

    /**
     * Analyze GDPR compliance
     */
    private static analyzeGdprCompliance(): GdprCompliance {
        const hasCookieConsent = this.checkCookieConsent();
        const hasPrivacyPolicy = this.checkPrivacyPolicy();
        const hasDataProcessingNotice = this.checkDataProcessingNotice();
        const hasUserConsent = this.checkUserConsent();

        let score = 0;
        if (hasCookieConsent) score += 30;
        if (hasPrivacyPolicy) score += 30;
        if (hasDataProcessingNotice) score += 20;
        if (hasUserConsent) score += 20;

        return {
            hasCookieConsent,
            hasPrivacyPolicy,
            hasDataProcessingNotice,
            hasUserConsent,
            complianceScore: score
        };
    }

    /**
     * Analyze CCPA compliance
     */
    private static analyzeCcpaCompliance(): CcpaCompliance {
        const hasDoNotSell = this.checkDoNotSell();
        const hasPrivacyRights = this.checkPrivacyRights();

        let score = 0;
        if (hasDoNotSell) score += 50;
        if (hasPrivacyRights) score += 50;

        return {
            hasDoNotSell,
            hasPrivacyRights,
            complianceScore: score
        };
    }

    /**
     * Check for cookie consent
     */
    private static checkCookieConsent(): boolean {
        const html = document.documentElement.outerHTML.toLowerCase();
        const keywords = ['cookie consent', 'accept cookies', 'cookie banner', 'cookie notice'];
        return keywords.some(keyword => html.includes(keyword));
    }

    /**
     * Check for privacy policy
     */
    private static checkPrivacyPolicy(): boolean {
        const links = Array.from(document.querySelectorAll('a'));
        return links.some(link => {
            const text = link.textContent?.toLowerCase() || '';
            const href = link.getAttribute('href')?.toLowerCase() || '';
            return text.includes('privacy') || href.includes('privacy');
        });
    }

    /**
     * Check for data processing notice
     */
    private static checkDataProcessingNotice(): boolean {
        const html = document.documentElement.outerHTML.toLowerCase();
        const keywords = ['data processing', 'personal data', 'data protection'];
        return keywords.some(keyword => html.includes(keyword));
    }

    /**
     * Check for user consent mechanisms
     */
    private static checkUserConsent(): boolean {
        const html = document.documentElement.outerHTML.toLowerCase();
        const keywords = ['i agree', 'i accept', 'consent', 'opt-in'];
        return keywords.some(keyword => html.includes(keyword));
    }

    /**
     * Check for "Do Not Sell" (CCPA)
     */
    private static checkDoNotSell(): boolean {
        const html = document.documentElement.outerHTML.toLowerCase();
        return html.includes('do not sell') || html.includes('donot sell');
    }

    /**
     * Check for privacy rights information
     */
    private static checkPrivacyRights(): boolean {
        const html = document.documentElement.outerHTML.toLowerCase();
        const keywords = ['privacy rights', 'your rights', 'data rights', 'ccpa'];
        return keywords.some(keyword => html.includes(keyword));
    }

    /**
     * Analyze cookie consent
     */
    private static analyzeCookieConsent(): CookieConsent {
        const win = window as any;
        const html = document.documentElement.outerHTML;

        let provider: string | null = null;
        const categories: string[] = [];

        // Detect cookie consent providers
        if (win.CookieConsent || html.includes('cookieconsent')) {
            provider = 'CookieConsent';
        } else if (win.OneTrust || html.includes('onetrust')) {
            provider = 'OneTrust';
        } else if (win.Cookiebot || html.includes('cookiebot')) {
            provider = 'Cookiebot';
        } else if (html.includes('cookie-banner') || html.includes('cookie-notice')) {
            provider = 'Custom';
        }

        // Detect cookie categories
        const categoryKeywords = ['necessary', 'functional', 'analytics', 'marketing', 'advertising', 'performance'];
        categoryKeywords.forEach(category => {
            if (html.toLowerCase().includes(category)) {
                categories.push(category);
            }
        });

        return {
            detected: provider !== null,
            provider,
            categories
        };
    }

    /**
     * Detect privacy features
     */
    private static detectPrivacyFeatures(): PrivacyFeature[] {
        const features: PrivacyFeature[] = [];

        if (this.checkCookieConsent()) {
            features.push({
                type: 'consent',
                description: 'Cookie consent mechanism detected'
            });
        }

        if (this.checkPrivacyPolicy()) {
            features.push({
                type: 'policy',
                description: 'Privacy policy link found'
            });
        }

        if (this.checkDoNotSell()) {
            features.push({
                type: 'rights',
                description: 'Do Not Sell option (CCPA) detected'
            });
        }

        return features;
    }

    /**
     * Detect library licenses
     */
    private static detectLicenses(): License[] {
        const licenses: License[] = [];
        const html = document.documentElement.outerHTML;

        // Common license patterns in comments
        const licensePatterns = [
            { pattern: /MIT License/i, license: 'MIT' },
            { pattern: /Apache License/i, license: 'Apache 2.0' },
            { pattern: /GPL/i, license: 'GPL' },
            { pattern: /BSD License/i, license: 'BSD' },
            { pattern: /ISC License/i, license: 'ISC' }
        ];

        licensePatterns.forEach(({ pattern, license }) => {
            if (pattern.test(html)) {
                licenses.push({
                    library: 'Detected in source',
                    license,
                    confidence: 'medium'
                });
            }
        });

        return licenses;
    }
}

export default ComplianceAnalyzer;
