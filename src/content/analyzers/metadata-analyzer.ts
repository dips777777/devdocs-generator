/**
 * Metadata & Business Context Analyzer
 * Extracts project information and business context
 */

export interface MetadataAnalysis {
    projectInfo: ProjectInfo;
    organization: Organization;
    socialMedia: SocialMedia;
    businessContext: BusinessContext;
}

export interface ProjectInfo {
    description: string | null;
    keywords: string[];
    author: string | null;
    version: string | null;
    lastModified: string | null;
}

export interface Organization {
    name: string | null;
    logo: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    address: string | null;
}

export interface SocialMedia {
    facebook: string | null;
    twitter: string | null;
    linkedin: string | null;
    instagram: string | null;
    youtube: string | null;
    github: string | null;
}

export interface BusinessContext {
    purpose: string | null;
    targetAudience: string[];
    industry: string | null;
}

class MetadataAnalyzer {

    /**
     * Analyze metadata
     */
    static analyze(): MetadataAnalysis {
        const projectInfo = this.extractProjectInfo();
        const organization = this.extractOrganization();
        const socialMedia = this.extractSocialMedia();
        const businessContext = this.extractBusinessContext();

        return {
            projectInfo,
            organization,
            socialMedia,
            businessContext
        };
    }

    /**
     * Extract project information
     */
    private static extractProjectInfo(): ProjectInfo {
        // Description from meta tags
        const descriptionMeta = document.querySelector('meta[name="description"]') ||
            document.querySelector('meta[property="og:description"]');
        const description = descriptionMeta?.getAttribute('content') || null;

        // Keywords
        const keywordsMeta = document.querySelector('meta[name="keywords"]');
        const keywordsContent = keywordsMeta?.getAttribute('content') || '';
        const keywords = keywordsContent.split(',').map(k => k.trim()).filter(k => k);

        // Author
        const authorMeta = document.querySelector('meta[name="author"]');
        const author = authorMeta?.getAttribute('content') || null;

        // Version
        const versionMeta = document.querySelector('meta[name="version"]') ||
            document.querySelector('meta[name="app-version"]');
        const version = versionMeta?.getAttribute('content') || null;

        // Last modified
        const lastModifiedMeta = document.querySelector('meta[name="last-modified"]') ||
            document.querySelector('meta[property="article:modified_time"]');
        const lastModified = lastModifiedMeta?.getAttribute('content') || null;

        return {
            description,
            keywords,
            author,
            version,
            lastModified
        };
    }

    /**
     * Extract organization information
     */
    private static extractOrganization(): Organization {
        // Organization name
        const ogSiteName = document.querySelector('meta[property="og:site_name"]');
        const appName = document.querySelector('meta[name="application-name"]');
        const name = ogSiteName?.getAttribute('content') ||
            appName?.getAttribute('content') ||
            null;

        // Logo
        const ogImage = document.querySelector('meta[property="og:image"]');
        const logo = ogImage?.getAttribute('content') || null;

        // Contact information
        const contactEmail = this.findEmail();
        const contactPhone = this.findPhone();
        const address = this.findAddress();

        return {
            name,
            logo,
            contactEmail,
            contactPhone,
            address
        };
    }

    /**
     * Find email address
     */
    private static findEmail(): string | null {
        const html = document.documentElement.outerHTML;
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const matches = html.match(emailRegex);

        if (matches && matches.length > 0) {
            // Return the first email that doesn't look like a placeholder
            const validEmail = matches.find(email =>
                !email.includes('example.com') &&
                !email.includes('test.com') &&
                !email.includes('placeholder')
            );
            return validEmail || matches[0];
        }

        return null;
    }

    /**
     * Find phone number
     */
    private static findPhone(): string | null {
        const html = document.documentElement.outerHTML;
        // Simple phone pattern (can be improved)
        const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
        const matches = html.match(phoneRegex);
        return matches && matches.length > 0 ? matches[0] : null;
    }

    /**
     * Find address
     */
    private static findAddress(): string | null {
        // Look for schema.org address
        const addressElement = document.querySelector('[itemtype*="PostalAddress"]');
        if (addressElement) {
            return addressElement.textContent?.trim() || null;
        }

        // Look for common address patterns
        const addressKeywords = document.querySelectorAll('[class*="address"], [id*="address"]');
        if (addressKeywords.length > 0) {
            return addressKeywords[0].textContent?.trim() || null;
        }

        return null;
    }

    /**
     * Extract social media links
     */
    private static extractSocialMedia(): SocialMedia {
        const links = Array.from(document.querySelectorAll('a[href]'));

        const findLink = (patterns: string[]): string | null => {
            const link = links.find(a => {
                const href = a.getAttribute('href') || '';
                return patterns.some(pattern => href.includes(pattern));
            });
            return link?.getAttribute('href') || null;
        };

        return {
            facebook: findLink(['facebook.com/', 'fb.com/']),
            twitter: findLink(['twitter.com/', 'x.com/']),
            linkedin: findLink(['linkedin.com/']),
            instagram: findLink(['instagram.com/']),
            youtube: findLink(['youtube.com/', 'youtu.be/']),
            github: findLink(['github.com/'])
        };
    }

    /**
     * Extract business context
     */
    private static extractBusinessContext(): BusinessContext {
        // Purpose from meta description or Open Graph
        const descriptionMeta = document.querySelector('meta[name="description"]') ||
            document.querySelector('meta[property="og:description"]');
        const purpose = descriptionMeta?.getAttribute('content') || null;

        // Target audience (inferred from keywords and content)
        const targetAudience: string[] = [];
        const html = document.documentElement.outerHTML.toLowerCase();

        const audienceKeywords = [
            { keyword: 'student', audience: 'Students' },
            { keyword: 'teacher', audience: 'Educators' },
            { keyword: 'business', audience: 'Businesses' },
            { keyword: 'developer', audience: 'Developers' },
            { keyword: 'enterprise', audience: 'Enterprises' },
            { keyword: 'consumer', audience: 'Consumers' },
            { keyword: 'professional', audience: 'Professionals' }
        ];

        audienceKeywords.forEach(({ keyword, audience }) => {
            if (html.includes(keyword)) {
                targetAudience.push(audience);
            }
        });

        // Industry (inferred from keywords and content)
        let industry: string | null = null;
        const industryKeywords = [
            { keyword: 'education', industry: 'Education' },
            { keyword: 'healthcare', industry: 'Healthcare' },
            { keyword: 'finance', industry: 'Finance' },
            { keyword: 'ecommerce', industry: 'E-commerce' },
            { keyword: 'technology', industry: 'Technology' },
            { keyword: 'government', industry: 'Government' },
            { keyword: 'entertainment', industry: 'Entertainment' }
        ];

        for (const { keyword, industry: ind } of industryKeywords) {
            if (html.includes(keyword)) {
                industry = ind;
                break;
            }
        }

        return {
            purpose,
            targetAudience: [...new Set(targetAudience)],
            industry
        };
    }
}

export default MetadataAnalyzer;
