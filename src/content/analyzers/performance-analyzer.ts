/**
 * Advanced Performance Analyzer
 * Captures Core Web Vitals and detailed performance metrics
 */

export interface PerformanceProfile {
    coreWebVitals: CoreWebVitals;
    resourceTiming: ResourceTimingAnalysis;
    renderingMetrics: RenderingMetrics;
    performanceScore: number; // 0-100
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    recommendations: string[];
    bottlenecks: Bottleneck[];
}

export interface CoreWebVitals {
    lcp: number | null; // Largest Contentful Paint (ms)
    fid: number | null; // First Input Delay (ms)
    cls: number | null; // Cumulative Layout Shift
    ttfb: number | null; // Time to First Byte (ms)
    inp: number | null; // Interaction to Next Paint (ms)
}

export interface ResourceTimingAnalysis {
    totalRequests: number;
    totalSize: number;
    totalDuration: number;
    slowestResources: ResourceTiming[];
    largestResources: ResourceTiming[];
    renderBlockingResources: ResourceTiming[];
}

export interface ResourceTiming {
    name: string;
    type: string;
    duration: number;
    size: number;
    startTime: number;
}

export interface RenderingMetrics {
    firstPaint: number | null;
    firstContentfulPaint: number | null;
    timeToInteractive: number | null;
    domContentLoaded: number;
    loadComplete: number;
}

export interface Bottleneck {
    type: 'script' | 'image' | 'css' | 'font' | 'network';
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    recommendation: string;
    resource?: string;
}

class PerformanceAnalyzer {

    /**
     * Analyze page performance and Core Web Vitals
     */
    static analyze(): PerformanceProfile {
        const coreWebVitals = this.getCoreWebVitals();
        const resourceTiming = this.analyzeResourceTiming();
        const renderingMetrics = this.getRenderingMetrics();
        const bottlenecks = this.detectBottlenecks(resourceTiming, coreWebVitals);

        // Calculate performance score
        const score = this.calculatePerformanceScore(coreWebVitals, resourceTiming, renderingMetrics);
        const grade = this.getGrade(score);
        const recommendations = this.generateRecommendations(bottlenecks, coreWebVitals);

        return {
            coreWebVitals,
            resourceTiming,
            renderingMetrics,
            performanceScore: score,
            grade,
            recommendations,
            bottlenecks
        };
    }

    /**
     * Get Core Web Vitals using Performance Observer API
     */
    private static getCoreWebVitals(): CoreWebVitals {
        const vitals: CoreWebVitals = {
            lcp: null,
            fid: null,
            cls: null,
            ttfb: null,
            inp: null
        };

        // Get LCP (Largest Contentful Paint)
        try {
            const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
            if (lcpEntries.length > 0) {
                vitals.lcp = Math.round((lcpEntries[lcpEntries.length - 1] as any).renderTime || (lcpEntries[lcpEntries.length - 1] as any).loadTime);
            }
        } catch (e) {
            // LCP not available
        }

        // Get FID (First Input Delay) - requires user interaction
        try {
            const fidEntries = performance.getEntriesByType('first-input');
            if (fidEntries.length > 0) {
                vitals.fid = Math.round((fidEntries[0] as any).processingStart - (fidEntries[0] as any).startTime);
            }
        } catch (e) {
            // FID not available
        }

        // Get CLS (Cumulative Layout Shift)
        try {
            const clsEntries = performance.getEntriesByType('layout-shift');
            let clsScore = 0;
            clsEntries.forEach((entry: any) => {
                if (!entry.hadRecentInput) {
                    clsScore += entry.value;
                }
            });
            vitals.cls = Math.round(clsScore * 1000) / 1000;
        } catch (e) {
            // CLS not available
        }

        // Get TTFB (Time to First Byte)
        try {
            const navTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
            if (navTiming) {
                vitals.ttfb = Math.round(navTiming.responseStart - navTiming.requestStart);
            }
        } catch (e) {
            // TTFB not available
        }

        return vitals;
    }

    /**
     * Analyze resource timing
     */
    private static analyzeResourceTiming(): ResourceTimingAnalysis {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

        let totalSize = 0;
        let totalDuration = 0;
        const resourceTimings: ResourceTiming[] = [];

        resources.forEach(resource => {
            const size = resource.transferSize || resource.encodedBodySize || 0;
            const duration = resource.duration;

            totalSize += size;
            totalDuration += duration;

            resourceTimings.push({
                name: resource.name,
                type: this.getResourceType(resource),
                duration: Math.round(duration),
                size: size,
                startTime: Math.round(resource.startTime)
            });
        });

        // Sort by duration and size
        const slowest = [...resourceTimings].sort((a, b) => b.duration - a.duration).slice(0, 10);
        const largest = [...resourceTimings].sort((a, b) => b.size - a.size).slice(0, 10);

        // Identify render-blocking resources
        const renderBlocking = resourceTimings.filter(r =>
            (r.type === 'script' || r.type === 'stylesheet') && r.startTime < 2000
        );

        return {
            totalRequests: resources.length,
            totalSize: totalSize,
            totalDuration: Math.round(totalDuration),
            slowestResources: slowest,
            largestResources: largest,
            renderBlockingResources: renderBlocking
        };
    }

    /**
     * Get rendering metrics
     */
    private static getRenderingMetrics(): RenderingMetrics {
        const paintEntries = performance.getEntriesByType('paint');
        const navTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

        return {
            firstPaint: paintEntries.find(e => e.name === 'first-paint')?.startTime || null,
            firstContentfulPaint: paintEntries.find(e => e.name === 'first-contentful-paint')?.startTime || null,
            timeToInteractive: null, // Would need additional calculation
            domContentLoaded: navTiming?.domContentLoadedEventEnd || 0,
            loadComplete: navTiming?.loadEventEnd || 0
        };
    }

    /**
     * Detect performance bottlenecks
     */
    private static detectBottlenecks(
        resourceTiming: ResourceTimingAnalysis,
        vitals: CoreWebVitals
    ): Bottleneck[] {
        const bottlenecks: Bottleneck[] = [];

        // Check LCP
        if (vitals.lcp && vitals.lcp > 2500) {
            bottlenecks.push({
                type: 'network',
                description: `Poor LCP: ${vitals.lcp}ms (target: <2500ms)`,
                severity: vitals.lcp > 4000 ? 'critical' : 'high',
                recommendation: 'Optimize largest content element, reduce server response time, or use CDN'
            });
        }

        // Check TTFB
        if (vitals.ttfb && vitals.ttfb > 600) {
            bottlenecks.push({
                type: 'network',
                description: `Slow server response: ${vitals.ttfb}ms TTFB`,
                severity: vitals.ttfb > 1000 ? 'high' : 'medium',
                recommendation: 'Optimize server-side processing, use caching, or upgrade hosting'
            });
        }

        // Check CLS
        if (vitals.cls && vitals.cls > 0.1) {
            bottlenecks.push({
                type: 'css',
                description: `Layout shifts detected: ${vitals.cls} CLS`,
                severity: vitals.cls > 0.25 ? 'high' : 'medium',
                recommendation: 'Set explicit dimensions for images/videos, avoid inserting content above existing content'
            });
        }

        // Check for large resources
        resourceTiming.largestResources.forEach(resource => {
            if (resource.size > 1000000) { // > 1MB
                bottlenecks.push({
                    type: 'image',
                    description: `Large resource: ${(resource.size / 1024 / 1024).toFixed(2)}MB`,
                    severity: resource.size > 3000000 ? 'high' : 'medium',
                    recommendation: 'Compress images, use modern formats (WebP, AVIF), implement lazy loading',
                    resource: resource.name
                });
            }
        });

        // Check render-blocking resources
        if (resourceTiming.renderBlockingResources.length > 3) {
            bottlenecks.push({
                type: 'script',
                description: `${resourceTiming.renderBlockingResources.length} render-blocking resources`,
                severity: 'medium',
                recommendation: 'Defer non-critical JavaScript, inline critical CSS, use async/defer attributes'
            });
        }

        return bottlenecks;
    }

    /**
     * Calculate overall performance score (0-100)
     */
    private static calculatePerformanceScore(
        vitals: CoreWebVitals,
        resourceTiming: ResourceTimingAnalysis,
        _rendering: RenderingMetrics
    ): number {
        let score = 100;

        // LCP scoring (weight: 25%)
        if (vitals.lcp) {
            if (vitals.lcp > 4000) score -= 25;
            else if (vitals.lcp > 2500) score -= 15;
            else if (vitals.lcp > 1500) score -= 5;
        }

        // FID scoring (weight: 25%)
        if (vitals.fid) {
            if (vitals.fid > 300) score -= 25;
            else if (vitals.fid > 100) score -= 15;
            else if (vitals.fid > 50) score -= 5;
        }

        // CLS scoring (weight: 25%)
        if (vitals.cls !== null) {
            if (vitals.cls > 0.25) score -= 25;
            else if (vitals.cls > 0.1) score -= 15;
            else if (vitals.cls > 0.05) score -= 5;
        }

        // TTFB scoring (weight: 15%)
        if (vitals.ttfb) {
            if (vitals.ttfb > 1000) score -= 15;
            else if (vitals.ttfb > 600) score -= 10;
            else if (vitals.ttfb > 300) score -= 5;
        }

        // Resource count (weight: 10%)
        if (resourceTiming.totalRequests > 150) score -= 10;
        else if (resourceTiming.totalRequests > 100) score -= 5;

        return Math.max(0, Math.round(score));
    }

    /**
     * Convert score to letter grade
     */
    private static getGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
        if (score >= 90) return 'A';
        if (score >= 80) return 'B';
        if (score >= 70) return 'C';
        if (score >= 60) return 'D';
        return 'F';
    }

    /**
     * Generate actionable recommendations
     */
    private static generateRecommendations(
        bottlenecks: Bottleneck[],
        vitals: CoreWebVitals
    ): string[] {
        const recommendations: string[] = [];

        // Add bottleneck recommendations
        bottlenecks.forEach(b => {
            if (!recommendations.includes(b.recommendation)) {
                recommendations.push(b.recommendation);
            }
        });

        // Add general recommendations
        if (vitals.lcp && vitals.lcp < 2500) {
            recommendations.push('✅ Excellent LCP - maintain current optimization');
        }

        if (recommendations.length === 0) {
            recommendations.push('Performance is excellent! No critical issues detected.');
        }

        return recommendations.slice(0, 5); // Top 5 recommendations
    }

    /**
     * Get resource type from PerformanceResourceTiming
     */
    private static getResourceType(resource: PerformanceResourceTiming): string {
        const initiatorType = resource.initiatorType;

        if (initiatorType === 'img' || initiatorType === 'image') return 'image';
        if (initiatorType === 'script') return 'script';
        if (initiatorType === 'css' || initiatorType === 'link') return 'stylesheet';
        if (initiatorType === 'xmlhttprequest' || initiatorType === 'fetch') return 'xhr';

        // Fallback: check URL extension
        const url = resource.name.toLowerCase();
        if (url.match(/\.(jpg|jpeg|png|gif|webp|svg|avif)$/)) return 'image';
        if (url.match(/\.(js)$/)) return 'script';
        if (url.match(/\.(css)$/)) return 'stylesheet';
        if (url.match(/\.(woff|woff2|ttf|otf)$/)) return 'font';

        return 'other';
    }
}

export default PerformanceAnalyzer;
