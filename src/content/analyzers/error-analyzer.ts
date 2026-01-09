/**
 * Error Handling & Logging Analyzer
 * Detects error tracking services and logging libraries
 */

export interface ErrorAnalysis {
    errorTracking: string[];
    loggingLibraries: string[];
    consoleUsage: ConsoleUsage;
    errorBoundaries: boolean;
    errorIndicators: ErrorIndicator[];
}

export interface ConsoleUsage {
    hasConsoleErrors: boolean;
    hasConsoleWarnings: boolean;
    errorCount: number;
    warningCount: number;
}

export interface ErrorIndicator {
    type: 'tracking' | 'logging' | 'boundary' | 'handler';
    name: string;
    confidence: 'high' | 'medium' | 'low';
    evidence: string;
}

class ErrorAnalyzer {

    /**
     * Analyze error handling and logging setup
     */
    static analyze(): ErrorAnalysis {
        const errorTracking = this.detectErrorTracking();
        const loggingLibraries = this.detectLoggingLibraries();
        const consoleUsage = this.analyzeConsoleUsage();
        const errorBoundaries = this.detectErrorBoundaries();
        const errorIndicators = this.collectIndicators();

        return {
            errorTracking,
            loggingLibraries,
            consoleUsage,
            errorBoundaries,
            errorIndicators
        };
    }

    /**
     * Detect error tracking services
     */
    private static detectErrorTracking(): string[] {
        const services: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Sentry
        if (win.Sentry ||
            win.__SENTRY__ ||
            scripts.some(s => s.src.includes('sentry')) ||
            html.includes('sentry')) {
            services.push('Sentry');
        }

        // Bugsnag
        if (win.Bugsnag ||
            scripts.some(s => s.src.includes('bugsnag')) ||
            html.includes('bugsnag')) {
            services.push('Bugsnag');
        }

        // Rollbar
        if (win.Rollbar ||
            win._rollbarConfig ||
            scripts.some(s => s.src.includes('rollbar')) ||
            html.includes('rollbar')) {
            services.push('Rollbar');
        }

        // LogRocket
        if (win.LogRocket ||
            scripts.some(s => s.src.includes('logrocket')) ||
            html.includes('logrocket')) {
            services.push('LogRocket');
        }

        // TrackJS
        if (win.trackJs ||
            scripts.some(s => s.src.includes('trackjs')) ||
            html.includes('trackjs')) {
            services.push('TrackJS');
        }

        // Raygun
        if (win.Raygun ||
            scripts.some(s => s.src.includes('raygun')) ||
            html.includes('raygun')) {
            services.push('Raygun');
        }

        // Airbrake
        if (win.Airbrake ||
            scripts.some(s => s.src.includes('airbrake')) ||
            html.includes('airbrake')) {
            services.push('Airbrake');
        }

        // New Relic
        if (win.newrelic ||
            win.NREUM ||
            scripts.some(s => s.src.includes('newrelic')) ||
            html.includes('newrelic')) {
            services.push('New Relic');
        }

        return services;
    }

    /**
     * Detect logging libraries
     */
    private static detectLoggingLibraries(): string[] {
        const libraries: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Winston (Node.js, but might be bundled)
        if (scripts.some(s => s.src.includes('winston')) ||
            html.includes('winston')) {
            libraries.push('Winston');
        }

        // Pino
        if (scripts.some(s => s.src.includes('pino')) ||
            html.includes('pino')) {
            libraries.push('Pino');
        }

        // Log4js
        if (scripts.some(s => s.src.includes('log4js')) ||
            html.includes('log4js')) {
            libraries.push('Log4js');
        }

        // Bunyan
        if (scripts.some(s => s.src.includes('bunyan')) ||
            html.includes('bunyan')) {
            libraries.push('Bunyan');
        }

        // Loglevel
        if (win.log ||
            scripts.some(s => s.src.includes('loglevel')) ||
            html.includes('loglevel')) {
            libraries.push('Loglevel');
        }

        // Debug
        if (scripts.some(s => s.src.includes('debug')) ||
            html.includes('debug.js')) {
            libraries.push('Debug');
        }

        return libraries;
    }

    /**
     * Analyze console usage
     */
    private static analyzeConsoleUsage(): ConsoleUsage {
        // Note: We can't actually read console output, but we can check if console methods are being used

        return {
            hasConsoleErrors: false, // Would need to intercept console
            hasConsoleWarnings: false,
            errorCount: 0,
            warningCount: 0
        };
    }

    /**
     * Detect error boundaries (React)
     */
    private static detectErrorBoundaries(): boolean {
        const win = window as any;

        // Check for React and error boundary patterns
        if (win.React) {
            // Look for componentDidCatch or getDerivedStateFromError in the page
            const html = document.documentElement.outerHTML;
            return html.includes('componentDidCatch') || html.includes('getDerivedStateFromError');
        }

        return false;
    }

    /**
     * Collect error handling indicators
     */
    private static collectIndicators(): ErrorIndicator[] {
        const indicators: ErrorIndicator[] = [];
        const win = window as any;

        // Check for global error handler
        if (win.onerror || win.addEventListener) {
            try {
                // Check if error event listener is registered
                const hasErrorListener = win.onerror !== null;
                if (hasErrorListener) {
                    indicators.push({
                        type: 'handler',
                        name: 'Global Error Handler',
                        confidence: 'high',
                        evidence: 'window.onerror is defined'
                    });
                }
            } catch (e) {
                // Can't access
            }
        }

        // Check for unhandled rejection handler
        if (win.onunhandledrejection) {
            indicators.push({
                type: 'handler',
                name: 'Unhandled Rejection Handler',
                confidence: 'high',
                evidence: 'window.onunhandledrejection is defined'
            });
        }

        // Check for Sentry
        if (win.Sentry) {
            indicators.push({
                type: 'tracking',
                name: 'Sentry Integration',
                confidence: 'high',
                evidence: 'Sentry global object detected'
            });
        }

        return indicators;
    }
}

export default ErrorAnalyzer;
