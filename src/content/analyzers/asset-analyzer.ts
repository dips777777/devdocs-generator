import { AssetAnalysis, Asset, ThirdPartyResource } from '../../types';
import Logger from '../../utils/logger';

/**
 * Analyzes assets and resources
 */
class AssetAnalyzer {
    /**
     * Perform asset analysis
     */
    static analyze(): AssetAnalysis {
        Logger.time('Asset Analysis');

        // Get resource sizes from Performance API
        const resourceSizes = this.getResourceSizes();

        const images = this.analyzeImages();
        const stylesheets = this.analyzeStylesheets();
        const scripts = this.analyzeScripts();
        const fonts = this.analyzeFonts();

        // Add sizes to assets
        this.addSizesToAssets(images, resourceSizes);
        this.addSizesToAssets(stylesheets, resourceSizes);
        this.addSizesToAssets(scripts, resourceSizes);
        this.addSizesToAssets(fonts, resourceSizes);

        const thirdParty = this.analyzeThirdParty([...images, ...stylesheets, ...scripts, ...fonts]);

        const totalSize = [...images, ...stylesheets, ...scripts, ...fonts]
            .reduce((sum, asset) => sum + (asset.size || 0), 0);

        Logger.timeEnd('Asset Analysis');

        return {
            images,
            stylesheets,
            scripts,
            fonts,
            thirdParty,
            totalSize
        };
    }

    /**
     * Analyze images
     */
    private static analyzeImages(): Asset[] {
        const images: Asset[] = [];
        const imgElements = document.querySelectorAll('img');

        imgElements.forEach(img => {
            if (img.src) {
                images.push({
                    url: img.src,
                    type: this.getImageType(img.src),
                    cached: this.isCached(img.src)
                });
            }
        });

        // Also check for background images
        const elementsWithBg = document.querySelectorAll('[style*="background-image"]');
        elementsWithBg.forEach(el => {
            const style = (el as HTMLElement).style.backgroundImage;
            const urlMatch = style.match(/url\(['"]?([^'"]+)['"]?\)/);

            if (urlMatch && urlMatch[1]) {
                images.push({
                    url: urlMatch[1],
                    type: this.getImageType(urlMatch[1]),
                    cached: this.isCached(urlMatch[1])
                });
            }
        });

        return images;
    }

    /**
     * Get image type from URL
     */
    private static getImageType(url: string): string {
        const extension = url.split('.').pop()?.toLowerCase().split('?')[0];
        return extension || 'unknown';
    }

    /**
     * Analyze stylesheets
     */
    private static analyzeStylesheets(): Asset[] {
        const stylesheets: Asset[] = [];
        const linkElements = document.querySelectorAll('link[rel="stylesheet"]');

        linkElements.forEach(link => {
            const href = link.getAttribute('href');
            if (href) {
                stylesheets.push({
                    url: this.resolveURL(href),
                    type: 'css',
                    cached: this.isCached(href)
                });
            }
        });

        return stylesheets;
    }

    /**
     * Analyze scripts
     */
    private static analyzeScripts(): Asset[] {
        const scripts: Asset[] = [];
        const scriptElements = document.querySelectorAll('script[src]');

        scriptElements.forEach(script => {
            const src = script.getAttribute('src');
            if (src) {
                scripts.push({
                    url: this.resolveURL(src),
                    type: 'javascript',
                    cached: this.isCached(src)
                });
            }
        });

        return scripts;
    }

    /**
     * Analyze fonts
     */
    private static analyzeFonts(): Asset[] {
        const fonts: Asset[] = [];

        // Check for @font-face rules
        for (const sheet of Array.from(document.styleSheets)) {
            try {
                const rules = sheet.cssRules || sheet.rules;

                for (const rule of Array.from(rules)) {
                    if (rule instanceof CSSFontFaceRule) {
                        const src = rule.style.getPropertyValue('src');
                        const urlMatches = src.matchAll(/url\(['"]?([^'"]+)['"]?\)/g);

                        for (const match of urlMatches) {
                            if (match[1]) {
                                fonts.push({
                                    url: this.resolveURL(match[1]),
                                    type: this.getFontType(match[1]),
                                    cached: this.isCached(match[1])
                                });
                            }
                        }
                    }
                }
            } catch (error) {
                // Cross-origin stylesheets may throw errors
                Logger.warn('Could not access stylesheet:', error);
            }
        }

        return fonts;
    }

    /**
     * Get font type from URL
     */
    private static getFontType(url: string): string {
        if (url.includes('.woff2')) return 'woff2';
        if (url.includes('.woff')) return 'woff';
        if (url.includes('.ttf')) return 'ttf';
        if (url.includes('.eot')) return 'eot';
        if (url.includes('.otf')) return 'otf';
        return 'font';
    }

    /**
     * Analyze third-party resources
     */
    private static analyzeThirdParty(assets: Asset[]): ThirdPartyResource[] {
        const thirdPartyMap = new Map<string, Asset[]>();
        const currentDomain = window.location.hostname;

        for (const asset of assets) {
            try {
                const url = new URL(asset.url);
                const domain = url.hostname;

                // Skip same-origin resources
                if (domain === currentDomain) {
                    continue;
                }

                if (!thirdPartyMap.has(domain)) {
                    thirdPartyMap.set(domain, []);
                }

                thirdPartyMap.get(domain)!.push(asset);
            } catch (error) {
                // Invalid URL
                continue;
            }
        }

        const thirdParty: ThirdPartyResource[] = [];

        for (const [domain, resources] of thirdPartyMap.entries()) {
            thirdParty.push({
                domain,
                purpose: this.identifyThirdPartyPurpose(domain),
                resources
            });
        }

        return thirdParty;
    }

    /**
     * Identify purpose of third-party domain
     */
    private static identifyThirdPartyPurpose(domain: string): string {
        const purposeMap: Record<string, string> = {
            'googleapis.com': 'Google APIs (Fonts, Maps, etc.)',
            'gstatic.com': 'Google Static Content',
            'cloudflare.com': 'CDN',
            'jsdelivr.net': 'CDN',
            'unpkg.com': 'CDN',
            'cdnjs.cloudflare.com': 'CDN',
            'fonts.googleapis.com': 'Google Fonts',
            'fonts.gstatic.com': 'Google Fonts',
            'google-analytics.com': 'Analytics',
            'googletagmanager.com': 'Tag Manager',
            'facebook.net': 'Facebook SDK',
            'twitter.com': 'Twitter SDK',
            'stripe.com': 'Payment Processing',
            'paypal.com': 'Payment Processing'
        };

        for (const [key, purpose] of Object.entries(purposeMap)) {
            if (domain.includes(key)) {
                return purpose;
            }
        }

        return 'Third-party resource';
    }

    /**
     * Check if resource is likely cached
     */
    private static isCached(url: string): boolean {
        // This is a heuristic - we can't actually check cache status from content script
        // We assume resources from CDNs are likely cached
        const cdnDomains = ['cdn', 'cloudflare', 'jsdelivr', 'unpkg', 'gstatic'];
        return cdnDomains.some(cdn => url.includes(cdn));
    }

    /**
     * Resolve relative URL to absolute
     */
    private static resolveURL(url: string): string {
        try {
            return new URL(url, window.location.href).href;
        } catch {
            return url;
        }
    }

    /**
     * Get resource sizes from Performance API
     */
    private static getResourceSizes(): Map<string, number> {
        const sizes = new Map<string, number>();

        try {
            // Get all performance entries
            const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

            for (const entry of entries) {
                // Use transferSize (includes headers) or encodedBodySize as fallback
                const size = entry.transferSize || entry.encodedBodySize || 0;

                if (size > 0) {
                    sizes.set(entry.name, size);
                }
            }
        } catch (error) {
            Logger.warn('Could not access Performance API:', error);
        }

        return sizes;
    }

    /**
     * Add sizes to assets from performance data
     */
    private static addSizesToAssets(assets: Asset[], resourceSizes: Map<string, number>): void {
        for (const asset of assets) {
            // Try exact match first
            if (resourceSizes.has(asset.url)) {
                asset.size = resourceSizes.get(asset.url);
            } else {
                // Try to find by comparing URLs (handle redirects, etc.)
                for (const [url, size] of resourceSizes.entries()) {
                    if (this.urlsMatch(asset.url, url)) {
                        asset.size = size;
                        break;
                    }
                }
            }
        }
    }

    /**
     * Check if two URLs match (handles different protocols, trailing slashes, etc.)
     */
    private static urlsMatch(url1: string, url2: string): boolean {
        try {
            const u1 = new URL(url1);
            const u2 = new URL(url2);

            // Compare pathname and hostname (ignore protocol and search params for matching)
            return u1.hostname === u2.hostname && u1.pathname === u2.pathname;
        } catch {
            // If URL parsing fails, do simple string comparison
            return url1 === url2;
        }
    }
}

export default AssetAnalyzer;
