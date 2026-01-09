/**
 * Testing & Coverage Analyzer
 * Detects testing frameworks, E2E tools, and coverage utilities
 */

export interface TestingAnalysis {
    testFrameworks: string[];
    e2eTools: string[];
    coverageTools: string[];
    hasTests: boolean;
    testIndicators: TestIndicator[];
}

export interface TestIndicator {
    type: 'unit' | 'e2e' | 'coverage' | 'assertion';
    name: string;
    confidence: 'high' | 'medium' | 'low';
    evidence: string;
}

class TestingAnalyzer {

    /**
     * Analyze testing and coverage setup
     */
    static analyze(): TestingAnalysis {
        const testFrameworks = this.detectTestFrameworks();
        const e2eTools = this.detectE2ETools();
        const coverageTools = this.detectCoverageTools();
        const testIndicators = this.collectIndicators();
        const hasTests = testFrameworks.length > 0 || e2eTools.length > 0;

        return {
            testFrameworks,
            e2eTools,
            coverageTools,
            hasTests,
            testIndicators
        };
    }

    /**
     * Detect unit/integration test frameworks
     */
    private static detectTestFrameworks(): string[] {
        const frameworks: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Jest
        if (win.jest ||
            scripts.some(s => s.src.includes('jest')) ||
            html.includes('jest')) {
            frameworks.push('Jest');
        }

        // Mocha
        if (win.mocha ||
            scripts.some(s => s.src.includes('mocha')) ||
            html.includes('mocha')) {
            frameworks.push('Mocha');
        }

        // Jasmine
        if (win.jasmine ||
            scripts.some(s => s.src.includes('jasmine')) ||
            html.includes('jasmine')) {
            frameworks.push('Jasmine');
        }

        // Vitest
        if (win.vitest ||
            scripts.some(s => s.src.includes('vitest')) ||
            html.includes('vitest')) {
            frameworks.push('Vitest');
        }

        // Karma
        if (win.__karma__ ||
            scripts.some(s => s.src.includes('karma')) ||
            html.includes('karma')) {
            frameworks.push('Karma');
        }

        // QUnit
        if (win.QUnit ||
            scripts.some(s => s.src.includes('qunit')) ||
            html.includes('qunit')) {
            frameworks.push('QUnit');
        }

        // AVA
        if (scripts.some(s => s.src.includes('ava')) ||
            html.includes('ava')) {
            frameworks.push('AVA');
        }

        // Tape
        if (scripts.some(s => s.src.includes('tape')) ||
            html.includes('tape')) {
            frameworks.push('Tape');
        }

        return frameworks;
    }

    /**
     * Detect E2E testing tools
     */
    private static detectE2ETools(): string[] {
        const tools: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Cypress
        if (win.Cypress ||
            win.cy ||
            scripts.some(s => s.src.includes('cypress')) ||
            html.includes('cypress')) {
            tools.push('Cypress');
        }

        // Playwright
        if (win.playwright ||
            scripts.some(s => s.src.includes('playwright')) ||
            html.includes('playwright')) {
            tools.push('Playwright');
        }

        // Puppeteer
        if (win.puppeteer ||
            scripts.some(s => s.src.includes('puppeteer')) ||
            html.includes('puppeteer')) {
            tools.push('Puppeteer');
        }

        // Selenium
        if (win.selenium ||
            win.webdriver ||
            scripts.some(s => s.src.includes('selenium')) ||
            html.includes('selenium')) {
            tools.push('Selenium');
        }

        // TestCafe
        if (win.testcafe ||
            scripts.some(s => s.src.includes('testcafe')) ||
            html.includes('testcafe')) {
            tools.push('TestCafe');
        }

        // WebdriverIO
        if (win.browser ||
            scripts.some(s => s.src.includes('webdriverio')) ||
            html.includes('webdriverio')) {
            tools.push('WebdriverIO');
        }

        // Nightwatch
        if (scripts.some(s => s.src.includes('nightwatch')) ||
            html.includes('nightwatch')) {
            tools.push('Nightwatch');
        }

        return tools;
    }

    /**
     * Detect coverage tools
     */
    private static detectCoverageTools(): string[] {
        const tools: string[] = [];
        const win = window as any;
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script'));

        // Istanbul/nyc
        if (win.__coverage__ ||
            scripts.some(s => s.src.includes('istanbul')) ||
            scripts.some(s => s.src.includes('nyc')) ||
            html.includes('istanbul') ||
            html.includes('nyc')) {
            tools.push('Istanbul/nyc');
        }

        // c8
        if (scripts.some(s => s.src.includes('c8')) ||
            html.includes('c8')) {
            tools.push('c8');
        }

        // Codecov
        if (scripts.some(s => s.src.includes('codecov')) ||
            html.includes('codecov')) {
            tools.push('Codecov');
        }

        // Coveralls
        if (scripts.some(s => s.src.includes('coveralls')) ||
            html.includes('coveralls')) {
            tools.push('Coveralls');
        }

        return tools;
    }

    /**
     * Collect testing indicators
     */
    private static collectIndicators(): TestIndicator[] {
        const indicators: TestIndicator[] = [];
        const win = window as any;

        // Check for test runner in window
        if (win.jasmine || win.mocha || win.jest) {
            indicators.push({
                type: 'unit',
                name: 'Test Runner Detected',
                confidence: 'high',
                evidence: 'Test framework found in window object'
            });
        }

        // Check for coverage object
        if (win.__coverage__) {
            indicators.push({
                type: 'coverage',
                name: 'Coverage Instrumentation',
                confidence: 'high',
                evidence: '__coverage__ object detected'
            });
        }

        // Check for Cypress
        if (win.Cypress) {
            indicators.push({
                type: 'e2e',
                name: 'Cypress E2E',
                confidence: 'high',
                evidence: 'Cypress global object detected'
            });
        }

        // Check for assertion libraries
        const html = document.documentElement.outerHTML;
        if (html.includes('chai') || html.includes('expect') || html.includes('assert')) {
            indicators.push({
                type: 'assertion',
                name: 'Assertion Library',
                confidence: 'medium',
                evidence: 'Assertion library keywords detected'
            });
        }

        return indicators;
    }
}

export default TestingAnalyzer;
