import { NetworkAnalysis, APIEndpoint, GraphQLQuery, WebSocketConnection, AuthMethod } from '../../types';
import Logger from '../../utils/logger';

/**
 * Analyzes network requests and API endpoints
 * Note: This analyzer needs to work with the background service worker
 * which intercepts network requests via webRequest API
 */
class NetworkAnalyzer {
    private static requests: Map<string, any> = new Map();
    private static websockets: WebSocketConnection[] = [];

    /**
     * Analyze collected network data
     */
    static analyze(networkData: any[]): NetworkAnalysis {
        Logger.time('Network Analysis');

        const apiEndpoints: APIEndpoint[] = [];
        const graphqlQueries: GraphQLQuery[] = [];
        const authMethods: AuthMethod[] = [];
        const endpointMap = new Map<string, APIEndpoint>();

        for (const request of networkData) {
            // Skip non-API requests (images, fonts, etc.)
            if (this.isAssetRequest(request.url)) {
                continue;
            }

            // Detect GraphQL
            if (this.isGraphQLRequest(request)) {
                graphqlQueries.push(this.parseGraphQLRequest(request));
                continue;
            }

            // Parse API endpoint
            const endpoint = this.parseAPIEndpoint(request);

            // Merge duplicate endpoints
            const key = `${endpoint.method}:${endpoint.url}`;
            if (endpointMap.has(key)) {
                const existing = endpointMap.get(key)!;
                existing.frequency++;
            } else {
                endpointMap.set(key, endpoint);
            }

            // Detect auth methods
            const auth = this.detectAuthMethod(request);
            if (auth && !authMethods.some(a => a.type === auth.type)) {
                authMethods.push(auth);
            }
        }

        // Fallback: Check document.cookie if no auth methods detected
        if (authMethods.length === 0 && typeof document !== 'undefined') {
            if (document.cookie && document.cookie.length > 0) {
                authMethods.push({
                    type: 'cookie',
                    details: 'Cookie-based authentication (Detected via DOM)'
                });
            }
        }

        apiEndpoints.push(...Array.from(endpointMap.values()));

        Logger.timeEnd('Network Analysis');

        return {
            apiEndpoints,
            graphqlQueries,
            websockets: this.websockets,
            authMethods,
            totalRequests: networkData.length
        };
    }

    /**
     * Check if request is for an asset
     */
    private static isAssetRequest(url: string): boolean {
        const assetExtensions = [
            '.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp', '.ico',
            '.woff', '.woff2', '.ttf', '.eot',
            '.css', '.js', '.map'
        ];

        return assetExtensions.some(ext => url.toLowerCase().includes(ext));
    }

    /**
     * Check if request is GraphQL
     */
    private static isGraphQLRequest(request: any): boolean {
        const url = request.url.toLowerCase();

        // Check URL
        if (url.includes('graphql') || url.includes('/gql')) {
            return true;
        }

        // Check request body
        if (request.requestBody) {
            const body = this.getRequestBody(request);
            if (body && (body.query || body.operationName)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Parse GraphQL request
     */
    private static parseGraphQLRequest(request: any): GraphQLQuery {
        const body = this.getRequestBody(request);

        return {
            endpoint: request.url,
            query: body?.query || '',
            variables: body?.variables,
            operationType: this.detectGraphQLOperationType(body?.query || '')
        };
    }

    /**
     * Detect GraphQL operation type
     */
    private static detectGraphQLOperationType(query: string): 'query' | 'mutation' | 'subscription' {
        const trimmed = query.trim().toLowerCase();

        if (trimmed.startsWith('mutation')) {
            return 'mutation';
        }

        if (trimmed.startsWith('subscription')) {
            return 'subscription';
        }

        return 'query';
    }

    /**
     * Parse API endpoint from request
     */
    private static parseAPIEndpoint(request: any): APIEndpoint {
        const url = new URL(request.url);
        const cleanUrl = `${url.origin}${url.pathname}`;

        return {
            url: cleanUrl,
            method: request.method || 'GET',
            headers: this.sanitizeHeaders(request.requestHeaders || {}),
            requestBody: this.getRequestBodyString(request),
            responseType: this.detectResponseType(request),
            status: request.statusCode,
            frequency: 1
        };
    }

    /**
     * Get request body
     */
    private static getRequestBody(request: any): any {
        if (!request.requestBody) {
            return null;
        }

        try {
            if (request.requestBody.raw) {
                const decoder = new TextDecoder();
                const text = decoder.decode(request.requestBody.raw[0].bytes);
                return JSON.parse(text);
            }

            if (request.requestBody.formData) {
                return request.requestBody.formData;
            }
        } catch (error) {
            Logger.warn('Failed to parse request body:', error);
        }

        return null;
    }

    /**
     * Get request body as string
     */
    private static getRequestBodyString(request: any): string | undefined {
        const body = this.getRequestBody(request);

        if (!body) {
            return undefined;
        }

        try {
            return JSON.stringify(body);
        } catch {
            return String(body);
        }
    }

    /**
     * Sanitize headers (remove sensitive data)
     */
    private static sanitizeHeaders(headers: any): Record<string, string> {
        const sanitized: Record<string, string> = {};
        const sensitiveHeaders = ['authorization', 'cookie', 'set-cookie', 'x-api-key'];

        // Handle both object and array formats
        if (Array.isArray(headers)) {
            // webRequest API returns headers as array of {name, value} objects
            for (const header of headers) {
                const lowerKey = header.name.toLowerCase();

                if (sensitiveHeaders.includes(lowerKey)) {
                    sanitized[header.name] = '[REDACTED]';
                } else {
                    sanitized[header.name] = String(header.value);
                }
            }
        } else if (headers && typeof headers === 'object') {
            // Handle object format
            for (const [key, value] of Object.entries(headers)) {
                const lowerKey = key.toLowerCase();

                if (sensitiveHeaders.includes(lowerKey)) {
                    sanitized[key] = '[REDACTED]';
                } else {
                    sanitized[key] = String(value);
                }
            }
        }

        return sanitized;
    }

    /**
     * Detect response type
     */
    private static detectResponseType(request: any): string {
        const contentType = request.responseHeaders?.find(
            (h: any) => h.name.toLowerCase() === 'content-type'
        );

        if (contentType) {
            const value = contentType.value.toLowerCase();

            if (value.includes('json')) return 'JSON';
            if (value.includes('xml')) return 'XML';
            if (value.includes('html')) return 'HTML';
            if (value.includes('text')) return 'Text';
        }

        return 'Unknown';
    }

    /**
     * Detect authentication method
     */
    private static detectAuthMethod(request: any): AuthMethod | null {
        const headers = request.requestHeaders || [];

        for (const header of headers) {
            const name = header.name.toLowerCase();
            const value = header.value.toLowerCase();

            // Bearer token
            if (name === 'authorization' && value.startsWith('bearer')) {
                return {
                    type: 'bearer',
                    details: 'JWT or OAuth Bearer token'
                };
            }

            // Basic auth
            if (name === 'authorization' && value.startsWith('basic')) {
                return {
                    type: 'basic',
                    details: 'HTTP Basic Authentication'
                };
            }

            // API Key
            if (name.includes('api-key') || name.includes('x-api-key')) {
                return {
                    type: 'custom',
                    details: 'API Key in header'
                };
            }

            // Cookie-based
            if (name === 'cookie') {
                return {
                    type: 'cookie',
                    details: 'Cookie-based authentication'
                };
            }
        }

        // Check response headers for Set-Cookie (session establishment)
        const responseHeaders = request.responseHeaders || [];
        for (const header of responseHeaders) {
            const name = header.name.toLowerCase();

            if (name === 'set-cookie') {
                return {
                    type: 'cookie',
                    details: 'Cookie-based authentication (Session)'
                };
            }
        }

        return null;
    }

    /**
     * Track WebSocket connection
     */
    static trackWebSocket(url: string, protocol?: string) {
        const existing = this.websockets.find(ws => ws.url === url);

        if (existing) {
            existing.messages++;
        } else {
            this.websockets.push({
                url,
                protocol,
                messages: 1
            });
        }
    }

    /**
     * Reset analyzer state
     */
    static reset() {
        this.requests.clear();
        this.websockets = [];
    }
}

export default NetworkAnalyzer;
