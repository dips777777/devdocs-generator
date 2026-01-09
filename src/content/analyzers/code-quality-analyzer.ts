/**
 * Code Quality Analyzer
 * Detects linters, formatters, and code quality tools
 */

export interface CodeQualityAnalysis {
    linters: string[];
    formatters: string[];
    typeChecking: string[];
    hasMinification: boolean;
    hasSourceMaps: boolean;
    codeQualityIndicators: QualityIndicator[];
}

export interface QualityIndicator {
    type: 'linter' | 'formatter' | 'type-checker' | 'bundler';
    name: string;
    confidence: 'high' | 'medium' | 'low';
    evidence: string;
}

class CodeQualityAnalyzer {

    /**
     * Analyze code quality
     */
    static analyze(): CodeQualityAnalysis {
        const linters = this.detectLinters();
        const formatters = this.detectFormatters();
        const typeChecking = this.detectTypeChecking();
        const hasMinification = this.checkMinification();
        const hasSourceMaps = this.checkSourceMaps();
        const codeQualityIndicators = this.collectIndicators();

        return {
            linters,
            formatters,
            typeChecking,
            hasMinification,
            hasSourceMaps,
            codeQualityIndicators
        };
    }

    /**
     * Detect linters
     */
    private static detectLinters(): string[] {
        const linters: string[] = [];
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // ESLint
        if (scripts.some(s => s.src.includes('eslint')) ||
            html.includes('eslint')) {
            linters.push('ESLint');
        }

        // TSLint
        if (scripts.some(s => s.src.includes('tslint')) ||
            html.includes('tslint')) {
            linters.push('TSLint');
        }

        // JSHint
        if (scripts.some(s => s.src.includes('jshint')) ||
            html.includes('jshint')) {
            linters.push('JSHint');
        }

        // StandardJS
        if (scripts.some(s => s.src.includes('standard')) ||
            html.includes('standard')) {
            linters.push('StandardJS');
        }

        return linters;
    }

    /**
     * Detect formatters
     */
    private static detectFormatters(): string[] {
        const formatters: string[] = [];
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Prettier
        if (scripts.some(s => s.src.includes('prettier')) ||
            html.includes('prettier')) {
            formatters.push('Prettier');
        }

        // EditorConfig
        if (html.includes('editorconfig')) {
            formatters.push('EditorConfig');
        }

        return formatters;
    }

    /**
     * Detect type checking
     */
    private static detectTypeChecking(): string[] {
        const typeCheckers: string[] = [];
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // TypeScript
        if (scripts.some(s => s.src.includes('.ts.js')) ||
            html.includes('__extends') ||
            html.includes('__assign') ||
            html.includes('typescript')) {
            typeCheckers.push('TypeScript');
        }

        // Flow
        if (scripts.some(s => s.src.includes('flow')) ||
            html.includes('flow-runtime') ||
            html.includes('@flow')) {
            typeCheckers.push('Flow');
        }

        // PropTypes (React)
        if (html.includes('PropTypes') || html.includes('prop-types')) {
            typeCheckers.push('PropTypes');
        }

        return typeCheckers;
    }

    /**
     * Check for minification
     */
    private static checkMinification(): boolean {
        const scripts = Array.from(document.querySelectorAll('script'));

        // Check for minified file names
        const hasMinifiedFiles = scripts.some(s =>
            s.src.includes('.min.js') ||
            s.src.includes('-min.js')
        );

        // Check for inline minified code (long lines, no whitespace)
        const inlineScripts = scripts.filter(s => !s.src && s.textContent);
        const hasMinifiedInline = inlineScripts.some(s => {
            const content = s.textContent || '';
            const lines = content.split('\n');
            // Minified code typically has very long lines
            return lines.some(line => line.length > 500);
        });

        return hasMinifiedFiles || hasMinifiedInline;
    }

    /**
     * Check for source maps
     */
    private static checkSourceMaps(): boolean {
        const scripts = Array.from(document.querySelectorAll('script'));
        const html = document.documentElement.outerHTML;

        // Check for source map files
        const hasSourceMapFiles = scripts.some(s => s.src.includes('.map'));

        // Check for source map comments
        const hasSourceMapComments = html.includes('//# sourceMappingURL=') ||
            html.includes('//@ sourceMappingURL=');

        return hasSourceMapFiles || hasSourceMapComments;
    }

    /**
     * Collect quality indicators
     */
    private static collectIndicators(): QualityIndicator[] {
        const indicators: QualityIndicator[] = [];
        const html = document.documentElement.outerHTML;

        // Check for ESLint config
        if (html.includes('.eslintrc') || html.includes('eslintConfig')) {
            indicators.push({
                type: 'linter',
                name: 'ESLint Configuration',
                confidence: 'high',
                evidence: 'ESLint config detected'
            });
        }

        // Check for TypeScript
        if (html.includes('__extends') || html.includes('__assign')) {
            indicators.push({
                type: 'type-checker',
                name: 'TypeScript',
                confidence: 'high',
                evidence: 'TypeScript helper functions detected'
            });
        }

        // Check for bundler output
        const scripts = Array.from(document.querySelectorAll('script'));
        if (scripts.some(s => s.src.includes('chunk') || s.src.includes('bundle'))) {
            indicators.push({
                type: 'bundler',
                name: 'Module Bundler',
                confidence: 'high',
                evidence: 'Bundled/chunked files detected'
            });
        }

        return indicators;
    }
}

export default CodeQualityAnalyzer;
