/**
 * Build & Deployment Analyzer
 * Detects build tools, package managers, CI/CD systems, and deployment platforms
 */

export interface BuildAnalysis {
    buildTool: string | null;
    bundler: string | null;
    packageManager: string | null;
    cicd: string[];
    deployment: string[];
    environment: 'development' | 'staging' | 'production' | 'unknown';
    buildIndicators: BuildIndicator[];
}

export interface BuildIndicator {
    type: 'build' | 'cicd' | 'deployment' | 'package';
    name: string;
    confidence: 'high' | 'medium' | 'low';
    evidence: string;
}

class BuildAnalyzer {

    /**
     * Analyze build and deployment configuration
     */
    static analyze(): BuildAnalysis {
        const buildTool = this.detectBuildTool();
        const bundler = this.detectBundler();
        const packageManager = this.detectPackageManager();
        const cicd = this.detectCICD();
        const deployment = this.detectDeployment();
        const environment = this.detectEnvironment();
        const buildIndicators = this.collectIndicators();

        return {
            buildTool,
            bundler,
            packageManager,
            cicd,
            deployment,
            environment,
            buildIndicators
        };
    }

    /**
     * Detect build tool
     */
    private static detectBuildTool(): string | null {
        // Check for build tool indicators in scripts
        const scripts = Array.from(document.querySelectorAll('script'));

        // TypeScript
        if (scripts.some(s => s.src.includes('.ts') || s.textContent?.includes('typescript'))) {
            return 'TypeScript';
        }

        // Babel
        if (scripts.some(s => s.src.includes('babel') || s.textContent?.includes('@babel'))) {
            return 'Babel';
        }

        // Check window object for build tool signatures
        const win = window as any;

        if (win.__NEXT_DATA__) return 'Next.js';
        if (win.__NUXT__) return 'Nuxt.js';
        if (win.Gatsby) return 'Gatsby';

        return null;
    }

    /**
     * Detect bundler
     */
    private static detectBundler(): string | null {
        const scripts = Array.from(document.querySelectorAll('script'));
        const win = window as any;

        // Webpack
        if (win.webpackChunk ||
            win.webpackJsonp ||
            scripts.some(s => s.src.match(/webpack/i))) {
            return 'Webpack';
        }

        // Vite
        if (win.__vite__ ||
            scripts.some(s => s.src.includes('/@vite/') || s.src.includes('vite'))) {
            return 'Vite';
        }

        // Rollup
        if (scripts.some(s => s.textContent?.includes('rollup'))) {
            return 'Rollup';
        }

        // Parcel
        if (scripts.some(s => s.src.match(/parcel/i))) {
            return 'Parcel';
        }

        // esbuild
        if (scripts.some(s => s.src.match(/esbuild/i))) {
            return 'esbuild';
        }

        // Turbopack (Next.js 13+)
        if (win.__TURBOPACK__) {
            return 'Turbopack';
        }

        return null;
    }

    /**
     * Detect package manager
     */
    private static detectPackageManager(): string | null {
        // Check for lock file references in meta tags or comments
        const html = document.documentElement.outerHTML;

        if (html.includes('pnpm-lock.yaml')) return 'pnpm';
        if (html.includes('yarn.lock')) return 'Yarn';
        if (html.includes('package-lock.json')) return 'npm';
        if (html.includes('bun.lockb')) return 'Bun';

        // Check for package manager specific patterns
        const scripts = Array.from(document.querySelectorAll('script'));

        if (scripts.some(s => s.src.includes('.pnpm'))) return 'pnpm';
        if (scripts.some(s => s.src.includes('yarn'))) return 'Yarn';

        return 'npm'; // Default assumption
    }

    /**
     * Detect CI/CD systems
     */
    private static detectCICD(): string[] {
        const cicd: string[] = [];
        const html = document.documentElement.outerHTML;
        const meta = Array.from(document.querySelectorAll('meta'));

        // GitHub Actions
        if (html.includes('github.com/actions') ||
            meta.some(m => m.content.includes('GitHub Actions'))) {
            cicd.push('GitHub Actions');
        }

        // GitLab CI
        if (html.includes('gitlab-ci') ||
            meta.some(m => m.content.includes('GitLab CI'))) {
            cicd.push('GitLab CI');
        }

        // CircleCI
        if (html.includes('circleci') ||
            meta.some(m => m.content.includes('CircleCI'))) {
            cicd.push('CircleCI');
        }

        // Jenkins
        if (html.includes('jenkins') ||
            meta.some(m => m.content.includes('Jenkins'))) {
            cicd.push('Jenkins');
        }

        // Travis CI
        if (html.includes('travis-ci') ||
            meta.some(m => m.content.includes('Travis CI'))) {
            cicd.push('Travis CI');
        }

        // Azure Pipelines
        if (html.includes('azure-pipelines') ||
            meta.some(m => m.content.includes('Azure Pipelines'))) {
            cicd.push('Azure Pipelines');
        }

        return cicd;
    }

    /**
     * Detect deployment platform
     */
    private static detectDeployment(): string[] {
        const deployment: string[] = [];
        const html = document.documentElement.outerHTML;
        const meta = Array.from(document.querySelectorAll('meta'));

        // Vercel
        if (html.includes('vercel') ||
            meta.some(m => m.name === 'vercel-deployment-id' || m.content.includes('vercel'))) {
            deployment.push('Vercel');
        }

        // Netlify
        if (html.includes('netlify') ||
            meta.some(m => m.name === 'netlify' || m.content.includes('netlify'))) {
            deployment.push('Netlify');
        }

        // AWS
        if (html.includes('amazonaws.com') ||
            html.includes('cloudfront') ||
            meta.some(m => m.content.includes('AWS'))) {
            deployment.push('AWS');
        }

        // Google Cloud
        if (html.includes('googleapis.com') ||
            html.includes('gcp') ||
            meta.some(m => m.content.includes('Google Cloud'))) {
            deployment.push('Google Cloud');
        }

        // Heroku
        if (html.includes('heroku') ||
            meta.some(m => m.content.includes('Heroku'))) {
            deployment.push('Heroku');
        }

        // Cloudflare Pages
        if (html.includes('pages.dev') ||
            meta.some(m => m.content.includes('Cloudflare Pages'))) {
            deployment.push('Cloudflare Pages');
        }

        // Azure
        if (html.includes('azurewebsites.net') ||
            meta.some(m => m.content.includes('Azure'))) {
            deployment.push('Azure');
        }

        // GitHub Pages
        if (html.includes('github.io') ||
            meta.some(m => m.content.includes('GitHub Pages'))) {
            deployment.push('GitHub Pages');
        }

        // Render
        if (html.includes('render.com') ||
            meta.some(m => m.content.includes('Render'))) {
            deployment.push('Render');
        }

        // Railway
        if (html.includes('railway.app') ||
            meta.some(m => m.content.includes('Railway'))) {
            deployment.push('Railway');
        }

        return deployment;
    }

    /**
     * Detect environment
     */
    private static detectEnvironment(): 'development' | 'staging' | 'production' | 'unknown' {
        const hostname = window.location.hostname;
        const url = window.location.href;

        // Development indicators
        if (hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname.includes('local.') ||
            url.includes(':3000') ||
            url.includes(':8080') ||
            url.includes(':5173')) {
            return 'development';
        }

        // Staging indicators
        if (hostname.includes('staging') ||
            hostname.includes('stage') ||
            hostname.includes('dev.') ||
            hostname.includes('test.') ||
            hostname.includes('qa.')) {
            return 'staging';
        }

        // Production (default for public domains)
        if (!hostname.includes('localhost') && !hostname.includes('127.0.0.1')) {
            return 'production';
        }

        return 'unknown';
    }

    /**
     * Collect all build indicators
     */
    private static collectIndicators(): BuildIndicator[] {
        const indicators: BuildIndicator[] = [];

        // Check for source maps (development indicator)
        const scripts = Array.from(document.querySelectorAll('script'));
        if (scripts.some(s => s.src.includes('.map'))) {
            indicators.push({
                type: 'build',
                name: 'Source Maps',
                confidence: 'high',
                evidence: 'Source map files detected'
            });
        }

        // Check for minification
        const hasMinified = scripts.some(s => s.src.includes('.min.'));
        if (hasMinified) {
            indicators.push({
                type: 'build',
                name: 'Minification',
                confidence: 'high',
                evidence: 'Minified files detected'
            });
        }

        // Check for code splitting
        const hasChunks = scripts.some(s => s.src.match(/chunk|bundle/i));
        if (hasChunks) {
            indicators.push({
                type: 'build',
                name: 'Code Splitting',
                confidence: 'high',
                evidence: 'Chunk/bundle files detected'
            });
        }

        // Check for hash-based filenames (cache busting)
        const hasHashes = scripts.some(s => s.src.match(/\.[a-f0-9]{8,}\./));
        if (hasHashes) {
            indicators.push({
                type: 'build',
                name: 'Cache Busting',
                confidence: 'high',
                evidence: 'Hash-based filenames detected'
            });
        }

        return indicators;
    }
}

export default BuildAnalyzer;
