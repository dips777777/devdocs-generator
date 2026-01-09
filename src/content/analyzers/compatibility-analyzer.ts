/**
 * Browser Compatibility Analyzer
 * Detects polyfills, transpilation, and compatibility features
 */

export interface CompatibilityAnalysis {
    polyfills: string[];
    transpilers: string[];
    featureDetection: string[];
    vendorPrefixes: VendorPrefix[];
    browserSpecificCode: boolean;
    mobileResponsive: boolean;
}

export interface VendorPrefix {
    property: string;
    prefixes: string[];
}

class CompatibilityAnalyzer {

    /**
     * Analyze browser compatibility
     */
    static analyze(): CompatibilityAnalysis {
        const polyfills = this.detectPolyfills();
        const transpilers = this.detectTranspilers();
        const featureDetection = this.detectFeatureDetection();
        const vendorPrefixes = this.detectVendorPrefixes();
        const browserSpecificCode = this.detectBrowserSpecificCode();
        const mobileResponsive = this.checkMobileResponsive();

        return {
            polyfills,
            transpilers,
            featureDetection,
            vendorPrefixes,
            browserSpecificCode,
            mobileResponsive
        };
    }

    /**
     * Detect polyfills
     */
    private static detectPolyfills(): string[] {
        const polyfills: string[] = [];
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // core-js
        if (scripts.some(s => s.src.includes('core-js')) ||
            html.includes('core-js')) {
            polyfills.push('core-js');
        }

        // regenerator-runtime
        if (scripts.some(s => s.src.includes('regenerator-runtime')) ||
            html.includes('regeneratorRuntime')) {
            polyfills.push('regenerator-runtime');
        }

        // polyfill.io
        if (scripts.some(s => s.src.includes('polyfill.io'))) {
            polyfills.push('polyfill.io');
        }

        // es6-shim
        if (scripts.some(s => s.src.includes('es6-shim')) ||
            html.includes('es6-shim')) {
            polyfills.push('es6-shim');
        }

        // Promise polyfill
        if (scripts.some(s => s.src.includes('promise-polyfill')) ||
            html.includes('promise-polyfill')) {
            polyfills.push('Promise polyfill');
        }

        // Fetch polyfill
        if (scripts.some(s => s.src.includes('whatwg-fetch')) ||
            scripts.some(s => s.src.includes('fetch-polyfill'))) {
            polyfills.push('Fetch polyfill');
        }

        // IntersectionObserver polyfill
        if (scripts.some(s => s.src.includes('intersection-observer'))) {
            polyfills.push('IntersectionObserver polyfill');
        }

        // ResizeObserver polyfill
        if (scripts.some(s => s.src.includes('resize-observer'))) {
            polyfills.push('ResizeObserver polyfill');
        }

        return polyfills;
    }

    /**
     * Detect transpilers
     */
    private static detectTranspilers(): string[] {
        const transpilers: string[] = [];
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Babel
        if (scripts.some(s => s.src.includes('babel')) ||
            html.includes('_babel') ||
            html.includes('babelHelpers')) {
            transpilers.push('Babel');
        }

        // TypeScript
        if (scripts.some(s => s.src.includes('.ts.js')) ||
            html.includes('__extends') ||
            html.includes('__assign')) {
            transpilers.push('TypeScript');
        }

        // SWC
        if (scripts.some(s => s.src.includes('swc')) ||
            html.includes('swc')) {
            transpilers.push('SWC');
        }

        return transpilers;
    }

    /**
     * Detect feature detection
     */
    private static detectFeatureDetection(): string[] {
        const features: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;

        // Modernizr
        if (win.Modernizr || html.includes('Modernizr')) {
            features.push('Modernizr');
        }

        // Feature.js
        if (win.feature || html.includes('feature.js')) {
            features.push('Feature.js');
        }

        // Manual feature detection patterns
        if (html.includes('typeof') && html.includes('undefined')) {
            features.push('Manual feature detection');
        }

        return features;
    }

    /**
     * Detect vendor prefixes
     */
    private static detectVendorPrefixes(): VendorPrefix[] {
        const prefixes: VendorPrefix[] = [];
        const prefixMap = new Map<string, Set<string>>();

        try {
            const styles = Array.from(document.styleSheets);
            for (const sheet of styles) {
                try {
                    const rules = sheet.cssRules || sheet.rules;
                    if (rules) {
                        for (let i = 0; i < rules.length; i++) {
                            const rule = rules[i] as CSSStyleRule;
                            if (rule.style) {
                                for (let j = 0; j < rule.style.length; j++) {
                                    const prop = rule.style[j];
                                    if (prop.startsWith('-webkit-') ||
                                        prop.startsWith('-moz-') ||
                                        prop.startsWith('-ms-') ||
                                        prop.startsWith('-o-')) {

                                        const baseProp = prop.replace(/^-\w+-/, '');
                                        if (!prefixMap.has(baseProp)) {
                                            prefixMap.set(baseProp, new Set());
                                        }
                                        const prefix = prop.match(/^-\w+-/)?.[0] || '';
                                        prefixMap.get(baseProp)!.add(prefix);
                                    }
                                }
                            }
                        }
                    }
                } catch (e) {
                    // Cross-origin stylesheet, skip
                }
            }
        } catch (e) {
            // Error accessing stylesheets
        }

        prefixMap.forEach((prefixSet, property) => {
            prefixes.push({
                property,
                prefixes: Array.from(prefixSet)
            });
        });

        return prefixes;
    }

    /**
     * Detect browser-specific code
     */
    private static detectBrowserSpecificCode(): boolean {
        const html = document.documentElement.outerHTML;
        const win = window as any;

        // Check for browser detection
        const browserChecks = [
            'navigator.userAgent',
            'navigator.vendor',
            'window.chrome',
            'window.safari',
            'document.documentMode', // IE
            'window.opera',
            'window.opr' // Opera
        ];

        return browserChecks.some(check => html.includes(check)) ||
            !!win.chrome ||
            !!win.safari ||
            !!(document as any).documentMode;
    }

    /**
     * Check mobile responsiveness
     */
    private static checkMobileResponsive(): boolean {
        // Check viewport meta tag
        const viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
            return false;
        }

        const content = viewport.getAttribute('content') || '';
        const hasResponsiveViewport = content.includes('width=device-width') ||
            content.includes('initial-scale');

        // Check for media queries
        let hasMediaQueries = false;
        try {
            const styles = Array.from(document.styleSheets);
            for (const sheet of styles) {
                try {
                    const rules = sheet.cssRules || sheet.rules;
                    if (rules) {
                        for (let i = 0; i < rules.length; i++) {
                            const rule = rules[i];
                            if (rule.type === CSSRule.MEDIA_RULE) {
                                hasMediaQueries = true;
                                break;
                            }
                        }
                    }
                    if (hasMediaQueries) break;
                } catch (e) {
                    // Cross-origin stylesheet, skip
                }
            }
        } catch (e) {
            // Error accessing stylesheets
        }

        return hasResponsiveViewport && hasMediaQueries;
    }
}

export default CompatibilityAnalyzer;
