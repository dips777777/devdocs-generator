/**
 * Accessibility Analyzer (WCAG 2.1)
 * Analyzes accessibility compliance and issues
 */

export interface AccessibilityAnalysis {
    wcagLevel: 'A' | 'AA' | 'AAA' | 'None';
    score: number; // 0-100
    issues: AccessibilityIssue[];
    contrastIssues: ContrastIssue[];
    ariaIssues: AriaIssue[];
    keyboardNavigation: boolean;
    hasSkipLinks: boolean;
    formAccessibility: FormAccessibility;
}

export interface AccessibilityIssue {
    type: 'critical' | 'serious' | 'moderate' | 'minor';
    wcagCriterion: string;
    description: string;
    element?: string;
    recommendation: string;
}

export interface ContrastIssue {
    element: string;
    foreground: string;
    background: string;
    ratio: number;
    required: number;
    passes: boolean;
}

export interface AriaIssue {
    type: 'missing' | 'invalid' | 'redundant';
    element: string;
    description: string;
}

export interface FormAccessibility {
    totalInputs: number;
    inputsWithLabels: number;
    inputsWithoutLabels: number;
    hasFieldsets: boolean;
}

class AccessibilityAnalyzer {

    /**
     * Analyze accessibility
     */
    static analyze(): AccessibilityAnalysis {
        const issues = this.detectIssues();
        const contrastIssues = this.checkColorContrast();
        const ariaIssues = this.checkAria();
        const keyboardNavigation = this.checkKeyboardNavigation();
        const hasSkipLinks = this.checkSkipLinks();
        const formAccessibility = this.analyzeFormAccessibility();

        const score = this.calculateScore(issues, contrastIssues, ariaIssues, formAccessibility);
        const wcagLevel = this.determineWcagLevel(score, issues);

        return {
            wcagLevel,
            score,
            issues,
            contrastIssues,
            ariaIssues,
            keyboardNavigation,
            hasSkipLinks,
            formAccessibility
        };
    }

    /**
     * Detect accessibility issues
     */
    private static detectIssues(): AccessibilityIssue[] {
        const issues: AccessibilityIssue[] = [];

        // Check for images without alt text
        const imagesWithoutAlt = document.querySelectorAll('img:not([alt])');
        if (imagesWithoutAlt.length > 0) {
            issues.push({
                type: 'serious',
                wcagCriterion: '1.1.1 Non-text Content',
                description: `${imagesWithoutAlt.length} images without alt text`,
                element: 'img',
                recommendation: 'Add descriptive alt attributes to all images'
            });
        }

        // Check for empty alt on decorative images
        const imagesWithEmptyAlt = document.querySelectorAll('img[alt=""]');
        if (imagesWithEmptyAlt.length > 0) {
            issues.push({
                type: 'minor',
                wcagCriterion: '1.1.1 Non-text Content',
                description: `${imagesWithEmptyAlt.length} images with empty alt (decorative)`,
                element: 'img',
                recommendation: 'Ensure these are truly decorative images'
            });
        }

        // Check for missing page language
        if (!document.documentElement.lang) {
            issues.push({
                type: 'serious',
                wcagCriterion: '3.1.1 Language of Page',
                description: 'Page language not specified',
                element: 'html',
                recommendation: 'Add lang attribute to html element'
            });
        }

        // Check for missing document title
        if (!document.title || document.title.trim() === '') {
            issues.push({
                type: 'serious',
                wcagCriterion: '2.4.2 Page Titled',
                description: 'Page has no title or empty title',
                element: 'title',
                recommendation: 'Add a descriptive page title'
            });
        }

        // Check for heading hierarchy
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
        if (headings.length > 0) {
            const h1Count = document.querySelectorAll('h1').length;
            if (h1Count === 0) {
                issues.push({
                    type: 'moderate',
                    wcagCriterion: '1.3.1 Info and Relationships',
                    description: 'No H1 heading found',
                    element: 'h1',
                    recommendation: 'Add a main H1 heading to the page'
                });
            } else if (h1Count > 1) {
                issues.push({
                    type: 'minor',
                    wcagCriterion: '1.3.1 Info and Relationships',
                    description: `Multiple H1 headings found (${h1Count})`,
                    element: 'h1',
                    recommendation: 'Consider using only one H1 per page'
                });
            }
        }

        // Check for links without text
        const linksWithoutText = Array.from(document.querySelectorAll('a')).filter(
            link => !link.textContent?.trim() && !link.getAttribute('aria-label')
        );
        if (linksWithoutText.length > 0) {
            issues.push({
                type: 'critical',
                wcagCriterion: '2.4.4 Link Purpose',
                description: `${linksWithoutText.length} links without text or aria-label`,
                element: 'a',
                recommendation: 'Add descriptive text or aria-label to all links'
            });
        }

        // Check for buttons without accessible names
        const buttonsWithoutText = Array.from(document.querySelectorAll('button')).filter(
            btn => !btn.textContent?.trim() && !btn.getAttribute('aria-label')
        );
        if (buttonsWithoutText.length > 0) {
            issues.push({
                type: 'critical',
                wcagCriterion: '4.1.2 Name, Role, Value',
                description: `${buttonsWithoutText.length} buttons without text or aria-label`,
                element: 'button',
                recommendation: 'Add descriptive text or aria-label to all buttons'
            });
        }

        return issues;
    }

    /**
     * Check color contrast (simplified)
     */
    private static checkColorContrast(): ContrastIssue[] {
        const issues: ContrastIssue[] = [];

        // This is a simplified check - full contrast checking requires complex color calculations
        // In a real implementation, you'd use a library like axe-core or calculate actual contrast ratios

        return issues;
    }

    /**
     * Check ARIA usage
     */
    private static checkAria(): AriaIssue[] {
        const issues: AriaIssue[] = [];

        // Check for invalid ARIA roles
        const elementsWithRole = document.querySelectorAll('[role]');
        const validRoles = ['alert', 'alertdialog', 'application', 'article', 'banner', 'button',
            'checkbox', 'columnheader', 'combobox', 'complementary', 'contentinfo', 'definition',
            'dialog', 'directory', 'document', 'feed', 'figure', 'form', 'grid', 'gridcell',
            'group', 'heading', 'img', 'link', 'list', 'listbox', 'listitem', 'log', 'main',
            'marquee', 'math', 'menu', 'menubar', 'menuitem', 'menuitemcheckbox', 'menuitemradio',
            'navigation', 'none', 'note', 'option', 'presentation', 'progressbar', 'radio',
            'radiogroup', 'region', 'row', 'rowgroup', 'rowheader', 'scrollbar', 'search',
            'searchbox', 'separator', 'slider', 'spinbutton', 'status', 'switch', 'tab',
            'table', 'tablist', 'tabpanel', 'term', 'textbox', 'timer', 'toolbar', 'tooltip',
            'tree', 'treegrid', 'treeitem'];

        elementsWithRole.forEach(el => {
            const role = el.getAttribute('role');
            if (role && !validRoles.includes(role)) {
                issues.push({
                    type: 'invalid',
                    element: el.tagName.toLowerCase(),
                    description: `Invalid ARIA role: ${role}`
                });
            }
        });

        // Check for redundant ARIA roles
        const redundantRoles = [
            { selector: 'nav[role="navigation"]', role: 'navigation' },
            { selector: 'main[role="main"]', role: 'main' },
            { selector: 'header[role="banner"]', role: 'banner' },
            { selector: 'footer[role="contentinfo"]', role: 'contentinfo' }
        ];

        redundantRoles.forEach(({ selector, role }) => {
            const elements = document.querySelectorAll(selector);
            if (elements.length > 0) {
                issues.push({
                    type: 'redundant',
                    element: selector,
                    description: `Redundant ARIA role="${role}" on semantic HTML element`
                });
            }
        });

        return issues;
    }

    /**
     * Check keyboard navigation
     */
    private static checkKeyboardNavigation(): boolean {
        // Check if interactive elements are keyboard accessible
        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [tabindex]');

        // Check for positive tabindex (anti-pattern)
        const positiveTabindex = document.querySelectorAll('[tabindex]:not([tabindex="-1"]):not([tabindex="0"])');

        return interactiveElements.length > 0 && positiveTabindex.length === 0;
    }

    /**
     * Check for skip links
     */
    private static checkSkipLinks(): boolean {
        const skipLinks = Array.from(document.querySelectorAll('a')).filter(
            link => link.textContent?.toLowerCase().includes('skip') ||
                link.getAttribute('href') === '#main' ||
                link.getAttribute('href') === '#content'
        );
        return skipLinks.length > 0;
    }

    /**
     * Analyze form accessibility
     */
    private static analyzeFormAccessibility(): FormAccessibility {
        const inputs = document.querySelectorAll('input, select, textarea');
        const totalInputs = inputs.length;

        let inputsWithLabels = 0;
        inputs.forEach(input => {
            const id = input.id;
            if (id && document.querySelector(`label[for="${id}"]`)) {
                inputsWithLabels++;
            } else if (input.closest('label')) {
                inputsWithLabels++;
            } else if (input.getAttribute('aria-label') || input.getAttribute('aria-labelledby')) {
                inputsWithLabels++;
            }
        });

        const hasFieldsets = document.querySelectorAll('fieldset').length > 0;

        return {
            totalInputs,
            inputsWithLabels,
            inputsWithoutLabels: totalInputs - inputsWithLabels,
            hasFieldsets
        };
    }

    /**
     * Calculate accessibility score
     */
    private static calculateScore(
        issues: AccessibilityIssue[],
        contrastIssues: ContrastIssue[],
        ariaIssues: AriaIssue[],
        formAccessibility: FormAccessibility
    ): number {
        let score = 100;

        // Deduct points for issues
        issues.forEach(issue => {
            switch (issue.type) {
                case 'critical': score -= 15; break;
                case 'serious': score -= 10; break;
                case 'moderate': score -= 5; break;
                case 'minor': score -= 2; break;
            }
        });

        // Deduct for contrast issues
        score -= contrastIssues.length * 5;

        // Deduct for ARIA issues
        ariaIssues.forEach(issue => {
            if (issue.type === 'invalid') score -= 5;
            if (issue.type === 'missing') score -= 3;
        });

        // Deduct for form accessibility
        if (formAccessibility.totalInputs > 0) {
            const labelPercentage = formAccessibility.inputsWithLabels / formAccessibility.totalInputs;
            score -= (1 - labelPercentage) * 20;
        }

        return Math.max(0, Math.min(100, Math.round(score)));
    }

    /**
     * Determine WCAG level
     */
    private static determineWcagLevel(score: number, issues: AccessibilityIssue[]): 'A' | 'AA' | 'AAA' | 'None' {
        const criticalIssues = issues.filter(i => i.type === 'critical').length;
        const seriousIssues = issues.filter(i => i.type === 'serious').length;

        if (criticalIssues > 0 || seriousIssues > 3) return 'None';
        if (score >= 90) return 'AAA';
        if (score >= 75) return 'AA';
        if (score >= 60) return 'A';
        return 'None';
    }
}

export default AccessibilityAnalyzer;
