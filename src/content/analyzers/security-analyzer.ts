import { SecurityAnalysis, SecurityHeader, Vulnerability, CookieInfo } from '../../types';
import Logger from '../../utils/logger';

/**
 * Analyzes security features and potential vulnerabilities
 */
class SecurityAnalyzer {
    /**
     * Perform security analysis
     */
    static analyze(): SecurityAnalysis {
        Logger.time('Security Analysis');

        const https = window.location.protocol === 'https:';
        const csp = this.getCSP();
        const headers = this.analyzeSecurityHeaders();
        const vulnerabilities = this.detectVulnerabilities();
        const cookies = this.analyzeCookies();

        Logger.timeEnd('Security Analysis');

        return {
            https,
            csp,
            headers,
            vulnerabilities,
            cookies
        };
    }

    /**
     * Get Content Security Policy
     */
    private static getCSP(): string | undefined {
        const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        return metaCSP?.getAttribute('content') || undefined;
    }

    /**
     * Analyze security headers (from meta tags)
     */
    private static analyzeSecurityHeaders(): SecurityHeader[] {
        const headers: SecurityHeader[] = [];

        // X-Frame-Options
        const xFrameOptions = document.querySelector('meta[http-equiv="X-Frame-Options"]');
        if (xFrameOptions) {
            headers.push({
                name: 'X-Frame-Options',
                value: xFrameOptions.getAttribute('content') || '',
                secure: true
            });
        }

        // X-Content-Type-Options
        const xContentType = document.querySelector('meta[http-equiv="X-Content-Type-Options"]');
        if (xContentType) {
            headers.push({
                name: 'X-Content-Type-Options',
                value: xContentType.getAttribute('content') || '',
                secure: true
            });
        }

        // Referrer-Policy
        const referrerPolicy = document.querySelector('meta[name="referrer"]');
        if (referrerPolicy) {
            headers.push({
                name: 'Referrer-Policy',
                value: referrerPolicy.getAttribute('content') || '',
                secure: true
            });
        }

        return headers;
    }

    /**
     * Detect potential security vulnerabilities
     */
    private static detectVulnerabilities(): Vulnerability[] {
        const vulnerabilities: Vulnerability[] = [];

        // Check for HTTP (not HTTPS)
        if (window.location.protocol !== 'https:') {
            vulnerabilities.push({
                type: 'Insecure Protocol',
                severity: 'high',
                description: 'Website is not using HTTPS',
                recommendation: 'Enable HTTPS to encrypt data in transit'
            });
        }

        // Check for missing CSP
        if (!this.getCSP()) {
            vulnerabilities.push({
                type: 'Missing CSP',
                severity: 'medium',
                description: 'No Content Security Policy detected',
                recommendation: 'Implement CSP to prevent XSS attacks'
            });
        }

        // Check for inline scripts (potential XSS risk)
        const inlineScripts = document.querySelectorAll('script:not([src])');
        if (inlineScripts.length > 0) {
            vulnerabilities.push({
                type: 'Inline Scripts',
                severity: 'low',
                description: `${inlineScripts.length} inline scripts detected`,
                recommendation: 'Move scripts to external files and use CSP'
            });
        }

        // Check for eval usage (code smell)
        const scriptsWithEval = this.detectEvalUsage();
        if (scriptsWithEval) {
            vulnerabilities.push({
                type: 'Eval Usage',
                severity: 'medium',
                description: 'Potential eval() usage detected',
                recommendation: 'Avoid eval() as it can execute arbitrary code'
            });
        }

        // Check for password inputs without autocomplete=off
        const passwordInputs = document.querySelectorAll('input[type="password"]:not([autocomplete="off"])');
        if (passwordInputs.length > 0) {
            vulnerabilities.push({
                type: 'Password Autocomplete',
                severity: 'low',
                description: 'Password fields allow autocomplete',
                recommendation: 'Consider adding autocomplete="off" for sensitive fields'
            });
        }

        // Check for forms without HTTPS action
        const insecureForms = document.querySelectorAll('form[action^="http:"]');
        if (insecureForms.length > 0) {
            vulnerabilities.push({
                type: 'Insecure Form',
                severity: 'high',
                description: `${insecureForms.length} forms submitting to HTTP`,
                recommendation: 'Use HTTPS for all form submissions'
            });
        }

        return vulnerabilities;
    }

    /**
     * Detect eval usage in scripts
     */
    private static detectEvalUsage(): boolean {
        const scripts = document.querySelectorAll('script:not([src])');

        for (const script of Array.from(scripts)) {
            if (script.textContent?.includes('eval(')) {
                return true;
            }
        }

        return false;
    }

    /**
     * Analyze cookies
     */
    private static analyzeCookies(): CookieInfo[] {
        const cookies: CookieInfo[] = [];
        const cookieString = document.cookie;

        if (!cookieString) {
            return cookies;
        }

        const cookiePairs = cookieString.split(';');

        for (const pair of cookiePairs) {
            const [name] = pair.trim().split('=');

            if (name) {
                // Note: We can't access HttpOnly, Secure, or SameSite flags from JavaScript
                // These would need to be checked via network headers
                cookies.push({
                    name: name.trim(),
                    secure: false, // Unknown from document.cookie
                    httpOnly: false, // Unknown from document.cookie
                    sameSite: undefined
                });
            }
        }

        return cookies;
    }
}

export default SecurityAnalyzer;
