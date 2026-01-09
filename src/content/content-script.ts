import { AnalysisResult, PerformanceMetrics, Message, ProgressUpdate } from '../types';
import DOMAnalyzer from './analyzers/dom-analyzer';
import FrameworkDetector from './analyzers/framework-detector';
import NetworkAnalyzer from './analyzers/network-analyzer';
import AssetAnalyzer from './analyzers/asset-analyzer';
import RoutingAnalyzer from './analyzers/routing-analyzer';
import StateAnalyzer from './analyzers/state-analyzer';
import SecurityAnalyzer from './analyzers/security-analyzer';
import ThirdPartyAnalyzer from './analyzers/third-party-analyzer';
import PerformanceAnalyzer from './analyzers/performance-analyzer';
import BuildAnalyzer from './analyzers/build-analyzer';
import TestingAnalyzer from './analyzers/testing-analyzer';
import ErrorAnalyzer from './analyzers/error-analyzer';
import AccessibilityAnalyzer from './analyzers/accessibility-analyzer';
import I18nAnalyzer from './analyzers/i18n-analyzer';
import CompatibilityAnalyzer from './analyzers/compatibility-analyzer';
import CodeQualityAnalyzer from './analyzers/code-quality-analyzer';
import ComplianceAnalyzer from './analyzers/compliance-analyzer';
import MetadataAnalyzer from './analyzers/metadata-analyzer';
import Logger from '../utils/logger';
import Sanitizer from '../utils/sanitizer';

/**
 * Main content script that orchestrates all analyzers
 */
class ContentScript {
    private static isAnalyzing = false;

    /**
     * Initialize content script
     */
    static init() {
        Logger.log('Content script initialized');

        // Listen for messages from popup/background
        chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
            this.handleMessage(message, sendResponse);
            return true; // Keep channel open for async response
        });

        // Track WebSocket connections
        this.trackWebSockets();
    }

    /**
     * Handle messages from extension
     */
    private static async handleMessage(message: Message, sendResponse: (response: any) => void) {
        try {
            switch (message.type) {
                case 'ANALYZE':
                    await this.performAnalysis(sendResponse);
                    break;

                default:
                    sendResponse({ error: 'Unknown message type' });
            }
        } catch (error) {
            Logger.error('Error handling message:', error);
            sendResponse({ error: String(error) });
        }
    }

    /**
     * Perform complete website analysis
     */
    private static async performAnalysis(sendResponse: (response: any) => void) {
        if (this.isAnalyzing) {
            sendResponse({ error: 'Analysis already in progress' });
            return;
        }

        this.isAnalyzing = true;
        Logger.time('Complete Analysis');

        try {
            // Send progress updates
            this.sendProgress('Starting analysis...', 0);

            // Collect performance metrics
            this.sendProgress('Collecting performance metrics...', 10);
            const performance = this.collectPerformanceMetrics();

            // Analyze DOM
            this.sendProgress('Analyzing DOM structure...', 20);
            const dom = DOMAnalyzer.analyze();

            // Detect frameworks
            this.sendProgress('Detecting frameworks...', 35);
            const framework = FrameworkDetector.detect();


            // Analyze assets
            this.sendProgress('Analyzing assets...', 50);
            const assets = AssetAnalyzer.analyze();

            // Analyze routing
            this.sendProgress('Analyzing routing...', 60);
            const routing = RoutingAnalyzer.analyze();

            // Analyze state management
            this.sendProgress('Analyzing state management...', 70);
            const state = StateAnalyzer.analyze();

            // Analyze security
            this.sendProgress('Analyzing security...', 80);
            const security = SecurityAnalyzer.analyze();

            // Request network data from background script
            this.sendProgress('Analyzing network requests...', 85);
            const networkData = await this.getNetworkData();
            const network = NetworkAnalyzer.analyze(networkData);

            // Analyze third-party services
            this.sendProgress('Detecting third-party services...', 92);
            const thirdParty = ThirdPartyAnalyzer.analyze();

            // Advanced Performance Profiling
            this.sendProgress('Profiling performance metrics...', 96);
            const performanceProfile = PerformanceAnalyzer.analyze();

            // Build & Deployment Analysis
            this.sendProgress('Analyzing build configuration...', 97);
            const buildAnalysis = BuildAnalyzer.analyze();

            // Testing & Coverage Analysis
            this.sendProgress('Detecting test frameworks...', 98);
            const testingAnalysis = TestingAnalyzer.analyze();

            // Error Handling & Logging Analysis
            this.sendProgress('Analyzing error handling...', 98);
            const errorAnalysis = ErrorAnalyzer.analyze();

            // Accessibility Analysis
            this.sendProgress('Checking accessibility...', 98);
            const accessibilityAnalysis = AccessibilityAnalyzer.analyze();

            // Internationalization Analysis
            this.sendProgress('Detecting i18n support...', 98);
            const i18nAnalysis = I18nAnalyzer.analyze();

            // Browser Compatibility Analysis
            this.sendProgress('Analyzing compatibility...', 99);
            const compatibilityAnalysis = CompatibilityAnalyzer.analyze();

            // Code Quality Analysis
            this.sendProgress('Checking code quality...', 99);
            const codeQualityAnalysis = CodeQualityAnalyzer.analyze();

            // Compliance Analysis
            this.sendProgress('Analyzing compliance...', 99);
            const complianceAnalysis = ComplianceAnalyzer.analyze();

            // Metadata Analysis
            this.sendProgress('Extracting metadata...', 99);
            const metadataAnalysis = MetadataAnalyzer.analyze();

            // Compile results
            this.sendProgress('Compiling results...', 99);
            const result: AnalysisResult = {
                url: window.location.href,
                timestamp: Date.now(),
                title: document.title,
                dom,
                framework,
                network,
                assets,
                routing,
                state,
                security,
                performance,
                thirdParty,
                performanceProfile,
                buildAnalysis,
                testingAnalysis,
                errorAnalysis,
                accessibilityAnalysis,
                i18nAnalysis,
                compatibilityAnalysis,
                codeQualityAnalysis,
                complianceAnalysis,
                metadataAnalysis
            };

            // Sanitize sensitive data
            const sanitized = Sanitizer.removeSensitiveData(result);

            this.sendProgress('Analysis complete!', 100);
            Logger.timeEnd('Complete Analysis');

            // Send results
            sendResponse({
                type: 'ANALYSIS_COMPLETE',
                data: sanitized
            });

        } catch (error) {
            Logger.error('Analysis failed:', error);
            sendResponse({
                type: 'ERROR',
                error: String(error)
            });
        } finally {
            this.isAnalyzing = false;
        }
    }

    /**
     * Collect performance metrics
     */
    private static collectPerformanceMetrics(): PerformanceMetrics {
        const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');

        const firstPaint = paint.find(p => p.name === 'first-paint');
        const firstContentfulPaint = paint.find(p => p.name === 'first-contentful-paint');

        // Try to get LCP
        let largestContentfulPaint: number | undefined;
        try {
            const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
            if (lcpEntries.length > 0) {
                largestContentfulPaint = lcpEntries[lcpEntries.length - 1].startTime;
            }
        } catch (error) {
            // LCP not available
        }

        return {
            loadTime: perf ? perf.loadEventEnd - perf.fetchStart : 0,
            domContentLoaded: perf ? perf.domContentLoadedEventEnd - perf.fetchStart : 0,
            firstPaint: firstPaint?.startTime,
            firstContentfulPaint: firstContentfulPaint?.startTime,
            largestContentfulPaint,
            totalResources: performance.getEntriesByType('resource').length,
            totalSize: this.calculateTotalSize()
        };
    }

    /**
     * Calculate total page size
     */
    private static calculateTotalSize(): number {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        return resources.reduce((total, resource) => {
            return total + (resource.transferSize || 0);
        }, 0);
    }

    /**
     * Get network data from background script
     */
    private static async getNetworkData(): Promise<any[]> {
        return new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { type: 'GET_NETWORK_DATA' },
                (response) => {
                    resolve(response?.data || []);
                }
            );
        });
    }

    /**
     * Send progress update
     */
    private static sendProgress(message: string, progress: number) {
        const update: ProgressUpdate = {
            stage: message,
            progress,
            message
        };

        chrome.runtime.sendMessage({
            type: 'PROGRESS',
            data: update
        });
    }

    /**
     * Track WebSocket connections
     */
    private static trackWebSockets() {
        const originalWebSocket = window.WebSocket;

        window.WebSocket = function (url: string | URL, protocols?: string | string[]) {
            const ws = new originalWebSocket(url, protocols);

            // Track connection
            NetworkAnalyzer.trackWebSocket(
                typeof url === 'string' ? url : url.toString(),
                Array.isArray(protocols) ? protocols[0] : protocols
            );

            return ws;
        } as any;

        // Preserve prototype
        window.WebSocket.prototype = originalWebSocket.prototype;
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ContentScript.init());
} else {
    ContentScript.init();
}
