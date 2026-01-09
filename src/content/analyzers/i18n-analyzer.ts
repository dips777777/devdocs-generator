/**
 * Internationalization (i18n) Analyzer
 * Detects i18n frameworks and language support
 */

export interface I18nAnalysis {
    hasI18n: boolean;
    frameworks: string[];
    detectedLanguages: string[];
    defaultLanguage: string | null;
    hasRtlSupport: boolean;
    translationPatterns: TranslationPattern[];
}

export interface TranslationPattern {
    type: 'attribute' | 'function' | 'file';
    pattern: string;
    confidence: 'high' | 'medium' | 'low';
}

class I18nAnalyzer {

    /**
     * Analyze internationalization
     */
    static analyze(): I18nAnalysis {
        const frameworks = this.detectI18nFrameworks();
        const detectedLanguages = this.detectLanguages();
        const defaultLanguage = this.getDefaultLanguage();
        const hasRtlSupport = this.checkRtlSupport();
        const translationPatterns = this.detectTranslationPatterns();
        const hasI18n = frameworks.length > 0 || detectedLanguages.length > 1;

        return {
            hasI18n,
            frameworks,
            detectedLanguages,
            defaultLanguage,
            hasRtlSupport,
            translationPatterns
        };
    }

    /**
     * Detect i18n frameworks
     */
    private static detectI18nFrameworks(): string[] {
        const frameworks: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // i18next
        if (win.i18next ||
            scripts.some(s => s.src.includes('i18next')) ||
            html.includes('i18next')) {
            frameworks.push('i18next');
        }

        // react-intl
        if (win.ReactIntl ||
            scripts.some(s => s.src.includes('react-intl')) ||
            html.includes('react-intl') ||
            html.includes('FormattedMessage')) {
            frameworks.push('react-intl');
        }

        // vue-i18n
        if (win.VueI18n ||
            scripts.some(s => s.src.includes('vue-i18n')) ||
            html.includes('vue-i18n')) {
            frameworks.push('vue-i18n');
        }

        // FormatJS
        if (scripts.some(s => s.src.includes('formatjs')) ||
            html.includes('formatjs')) {
            frameworks.push('FormatJS');
        }

        // Polyglot
        if (win.Polyglot ||
            scripts.some(s => s.src.includes('polyglot')) ||
            html.includes('polyglot')) {
            frameworks.push('Polyglot');
        }

        // Angular i18n
        if (html.includes('i18n-') || html.includes('ng-i18n')) {
            frameworks.push('Angular i18n');
        }

        // LinguiJS
        if (scripts.some(s => s.src.includes('lingui')) ||
            html.includes('lingui')) {
            frameworks.push('LinguiJS');
        }

        return frameworks;
    }

    /**
     * Detect languages
     */
    private static detectLanguages(): string[] {
        const languages = new Set<string>();

        // Check HTML lang attribute
        const htmlLang = document.documentElement.lang;
        if (htmlLang) {
            languages.add(htmlLang.split('-')[0]);
        }

        // Check meta tags
        const metaLang = document.querySelector('meta[http-equiv="content-language"]');
        if (metaLang) {
            const content = metaLang.getAttribute('content');
            if (content) {
                languages.add(content.split('-')[0]);
            }
        }

        // Check for language switchers
        const langSwitchers = document.querySelectorAll('[class*="lang"], [class*="language"], [id*="lang"]');
        langSwitchers.forEach(el => {
            const text = el.textContent?.toLowerCase() || '';
            const commonLangs = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar', 'hi'];
            commonLangs.forEach(lang => {
                if (text.includes(lang)) {
                    languages.add(lang);
                }
            });
        });

        // Check for lang attributes in elements
        document.querySelectorAll('[lang]').forEach(el => {
            const lang = el.getAttribute('lang');
            if (lang) {
                languages.add(lang.split('-')[0]);
            }
        });

        return Array.from(languages);
    }

    /**
     * Get default language
     */
    private static getDefaultLanguage(): string | null {
        // Check HTML lang
        const htmlLang = document.documentElement.lang;
        if (htmlLang) {
            return htmlLang;
        }

        // Check meta tag
        const metaLang = document.querySelector('meta[http-equiv="content-language"]');
        if (metaLang) {
            return metaLang.getAttribute('content');
        }

        // Check navigator language
        if (navigator.language) {
            return navigator.language;
        }

        return null;
    }

    /**
     * Check RTL support
     */
    private static checkRtlSupport(): boolean {
        // Check for dir="rtl" attribute
        if (document.documentElement.dir === 'rtl') {
            return true;
        }

        // Check for RTL in CSS
        const styles = Array.from(document.styleSheets);
        for (const sheet of styles) {
            try {
                const rules = sheet.cssRules || sheet.rules;
                if (rules) {
                    for (let i = 0; i < rules.length; i++) {
                        const rule = rules[i] as CSSStyleRule;
                        if (rule.style && rule.style.direction === 'rtl') {
                            return true;
                        }
                    }
                }
            } catch (e) {
                // Cross-origin stylesheet, skip
            }
        }

        // Check for RTL languages
        const htmlLang = document.documentElement.lang;
        const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
        if (htmlLang && rtlLanguages.some(lang => htmlLang.startsWith(lang))) {
            return true;
        }

        return false;
    }

    /**
     * Detect translation patterns
     */
    private static detectTranslationPatterns(): TranslationPattern[] {
        const patterns: TranslationPattern[] = [];
        const html = document.documentElement.outerHTML;

        // Check for data-i18n attributes
        if (html.includes('data-i18n')) {
            patterns.push({
                type: 'attribute',
                pattern: 'data-i18n',
                confidence: 'high'
            });
        }

        // Check for translation functions
        const translationFunctions = ['t(', 'translate(', '$t(', 'i18n(', '__('];
        translationFunctions.forEach(func => {
            if (html.includes(func)) {
                patterns.push({
                    type: 'function',
                    pattern: func,
                    confidence: 'high'
                });
            }
        });

        // Check for locale files
        const scripts = Array.from(document.querySelectorAll('script'));
        const hasLocaleFiles = scripts.some(s =>
            s.src.includes('/locale/') ||
            s.src.includes('/lang/') ||
            s.src.includes('/i18n/') ||
            s.src.includes('/translations/')
        );
        if (hasLocaleFiles) {
            patterns.push({
                type: 'file',
                pattern: 'Locale files detected',
                confidence: 'high'
            });
        }

        return patterns;
    }
}

export default I18nAnalyzer;
