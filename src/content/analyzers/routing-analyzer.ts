import { RoutingAnalysis, Route } from '../../types';
import Logger from '../../utils/logger';

/**
 * Analyzes routing and navigation patterns
 */
class RoutingAnalyzer {
    /**
     * Perform routing analysis
     */
    static analyze(): RoutingAnalysis {
        Logger.time('Routing Analysis');

        const type = this.detectRoutingType();
        const routes = this.extractRoutes();
        const navigationPattern = this.detectNavigationPattern();

        Logger.timeEnd('Routing Analysis');

        return {
            type,
            routes,
            navigationPattern
        };
    }

    /**
     * Detect routing type (SPA, MPA, or hybrid)
     */
    private static detectRoutingType(): 'spa' | 'mpa' | 'hybrid' {
        const win = window as any;

        // Check for SPA frameworks
        if (win.React || win.Vue || win.Angular || win.__NEXT_DATA__) {
            return 'spa';
        }

        // Check for history API usage
        if (this.usesHistoryAPI()) {
            return 'spa';
        }

        // Check for hash routing
        if (window.location.hash.startsWith('#/')) {
            return 'spa';
        }

        return 'mpa';
    }

    /**
     * Check if site uses History API
     */
    private static usesHistoryAPI(): boolean {
        const win = window as any;

        // Check if pushState/replaceState have been called
        return !!(win.__historyAPIUsed ||
            win.history.pushState.toString().includes('[native code]') === false);
    }

    /**
     * Extract routes from the application
     */
    private static extractRoutes(): Route[] {
        const routes: Route[] = [];

        // Try to extract from React Router
        routes.push(...this.extractReactRoutes());

        // Try to extract from Vue Router
        routes.push(...this.extractVueRoutes());

        // Try to extract from Angular Router
        routes.push(...this.extractAngularRoutes());

        // Extract from links if no framework routes found
        if (routes.length === 0) {
            routes.push(...this.extractLinksAsRoutes());
        }

        return routes;
    }

    /**
     * Extract React Router routes
     */
    private static extractReactRoutes(): Route[] {
        const routes: Route[] = [];
        const win = window as any;

        // Try to find React Router instance
        if (win.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
            // This is a simplified extraction - real implementation would need
            // to traverse React fiber tree to find Route components
            Logger.log('React Router detected, but route extraction requires deeper analysis');
        }

        return routes;
    }

    /**
     * Extract Vue Router routes
     */
    private static extractVueRoutes(): Route[] {
        const routes: Route[] = [];
        const win = window as any;

        // Try to find Vue Router instance
        if (win.$router || win.__VUE_ROUTER__) {
            const router = win.$router || win.__VUE_ROUTER__;

            if (router.options && router.options.routes) {
                for (const route of router.options.routes) {
                    routes.push({
                        path: route.path,
                        component: route.component?.name || route.name,
                        params: this.extractRouteParams(route.path)
                    });
                }
            }
        }

        return routes;
    }

    /**
     * Extract Angular Router routes
     */
    private static extractAngularRoutes(): Route[] {
        const routes: Route[] = [];
        // Angular route extraction would require access to the router configuration
        // This is complex and would need deeper integration
        return routes;
    }

    /**
     * Extract routes from navigation links
     */
    private static extractLinksAsRoutes(): Route[] {
        const routes: Route[] = [];
        const links = document.querySelectorAll('a[href]');
        const seenPaths = new Set<string>();

        links.forEach(link => {
            const href = link.getAttribute('href');

            if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
                return;
            }

            try {
                const url = new URL(href, window.location.href);
                const path = url.pathname;

                if (!seenPaths.has(path)) {
                    seenPaths.add(path);
                    routes.push({
                        path,
                        params: this.extractRouteParams(path)
                    });
                }
            } catch (error) {
                // Invalid URL
            }
        });

        return routes;
    }

    /**
     * Extract route parameters from path
     */
    private static extractRouteParams(path: string): string[] | undefined {
        const params: string[] = [];

        // Match :param or {param} patterns
        const paramMatches = path.matchAll(/:([a-zA-Z0-9_]+)|\{([a-zA-Z0-9_]+)\}/g);

        for (const match of paramMatches) {
            params.push(match[1] || match[2]);
        }

        return params.length > 0 ? params : undefined;
    }

    /**
     * Detect navigation pattern
     */
    private static detectNavigationPattern(): string {
        // Check for hash routing
        if (window.location.hash.startsWith('#/')) {
            return 'Hash-based routing';
        }

        // Check for History API
        if (this.usesHistoryAPI()) {
            return 'HTML5 History API';
        }

        // Check for server-side routing
        return 'Server-side routing';
    }
}

export default RoutingAnalyzer;
