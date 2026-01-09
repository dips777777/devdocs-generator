import { AnalysisResult } from '../types';

export interface PrivacyScore {
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    score: number; // 0-100
    issues: string[];
    trackers: string[];
    cookies: number;
}

/**
 * Privacy Service for auditing data practices
 */
class PrivacyService {

    /**
     * Calculate privacy score based on analysis
     */
    static calculateScore(data: AnalysisResult): PrivacyScore {
        let score = 100;
        const issues: string[] = [];

        // 1. Check HTTPS
        if (!data.security.https) {
            score -= 20;
            issues.push('Insecure Connection (No HTTPS)');
        }

        // 2. Check Third-Party Trackers
        // Aggregate relevant categories from ThirdPartyAnalysis
        const trackers: { name: string; category: string }[] = [];

        if (data.thirdParty) {
            // Check Analytics
            if (data.thirdParty.analytics) {
                data.thirdParty.analytics.forEach(l => trackers.push({ name: l.name, category: 'Analytics' }));
            }
            // Check Advertising
            if (data.thirdParty.advertising) {
                data.thirdParty.advertising.forEach(l => trackers.push({ name: l.name, category: 'Advertising' }));
            }
            // Check Social
            if (data.thirdParty.social) {
                data.thirdParty.social.forEach(l => trackers.push({ name: l.name, category: 'Social' }));
            }
        }

        if (trackers.length > 0) {
            score -= (trackers.length * 5); // -5 per tracker
            issues.push(`${trackers.length} Third-Party Trackers detected`);
        }

        // 3. Check Cookies
        // Heuristic: specific count if available, otherwise just general check
        const cookieCount = data.security.cookies?.length || 0;
        if (cookieCount > 10) {
            score -= 5;
            issues.push('High volume of cookies detected');
        }

        // 4. CSP Check
        if (!data.security.csp) {
            score -= 10;
            issues.push('Missing Content Security Policy');
        }

        // Cap at 0
        score = Math.max(0, score);

        // Grade
        let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
        if (score >= 90) grade = 'A';
        else if (score >= 80) grade = 'B';
        else if (score >= 70) grade = 'C';
        else if (score >= 60) grade = 'D';

        return {
            grade,
            score,
            issues,
            trackers: trackers.map(t => t.name),
            cookies: cookieCount
        };
    }
}

export default PrivacyService;
