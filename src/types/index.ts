// Core data structures for the extension

export interface AnalysisResult {
    url: string;
    timestamp: number;
    title: string;
    dom: DOMAnalysis;
    framework: FrameworkAnalysis;
    network: NetworkAnalysis;
    assets: AssetAnalysis;
    routing: RoutingAnalysis;
    state: StateAnalysis;
    security: SecurityAnalysis;
    performance: PerformanceMetrics;
    thirdParty?: ThirdPartyAnalysis;
    performanceProfile?: PerformanceProfile;
    seoAnalysis?: SEOAnalysis;
    accessibilityAudit?: AccessibilityAudit;
    buildAnalysis?: BuildAnalysis;
    testingAnalysis?: TestingAnalysis;
    errorAnalysis?: ErrorAnalysis;
    accessibilityAnalysis?: AccessibilityAnalysis;
    i18nAnalysis?: I18nAnalysis;
    compatibilityAnalysis?: CompatibilityAnalysis;
    codeQualityAnalysis?: CodeQualityAnalysis;
    complianceAnalysis?: ComplianceAnalysis;
    metadataAnalysis?: MetadataAnalysis;
}

export interface ThirdPartyAnalysis {
    analytics: Library[];
    advertising: Library[];
    cdn: Library[];
    chat: Library[];
    payments: Library[];
    email: Library[];
    errorTracking: Library[];
    hosting: Library[];
    fonts: Library[];
    videoPlayers: Library[];
    maps: Library[];
    social: Library[];
    seo: Library[];
    security: Library[];
    performance: Library[];
    total: number;
}

export interface DOMAnalysis {
    totalNodes: number;
    depth: number;
    semanticElements: SemanticElement[];
    componentHierarchy: ComponentNode[];
    headings: HeadingStructure[];
    forms: FormAnalysis[];
    accessibility: AccessibilityInfo;
}

export interface SemanticElement {
    tag: string;
    count: number;
    usage: string;
}

export interface ComponentNode {
    type: string;
    name: string;
    props?: Record<string, unknown>;
    children: ComponentNode[];
    lineNumber?: number;
}

export interface HeadingStructure {
    level: number;
    text: string;
    id?: string;
}

export interface FormAnalysis {
    id?: string;
    action?: string;
    method: string;
    fields: FormField[];
}

export interface FormField {
    name: string;
    type: string;
    required: boolean;
    validation?: string;
}

export interface AccessibilityInfo {
    ariaLabels: number;
    altTexts: number;
    landmarks: number;
    issues: string[];
}

export interface FrameworkAnalysis {
    detected: string[];
    primary?: string;
    version?: string;
    libraries: Library[];
    buildTool?: string;
}

export interface Library {
    name: string;
    version?: string;
    purpose: string;
}

export interface NetworkAnalysis {
    apiEndpoints: APIEndpoint[];
    graphqlQueries: GraphQLQuery[];
    websockets: WebSocketConnection[];
    authMethods: AuthMethod[];
    totalRequests: number;
}

export interface APIEndpoint {
    url: string;
    method: string;
    headers: Record<string, string>;
    requestBody?: string;
    responseType: string;
    status?: number;
    frequency: number;
}

export interface GraphQLQuery {
    endpoint: string;
    query: string;
    variables?: Record<string, unknown>;
    operationType: 'query' | 'mutation' | 'subscription';
}

export interface WebSocketConnection {
    url: string;
    protocol?: string;
    messages: number;
}

export interface AuthMethod {
    type: 'cookie' | 'bearer' | 'basic' | 'oauth' | 'custom';
    details: string;
}

export interface AssetAnalysis {
    images: Asset[];
    stylesheets: Asset[];
    scripts: Asset[];
    fonts: Asset[];
    thirdParty: ThirdPartyResource[];
    totalSize: number;
}

export interface Asset {
    url: string;
    type: string;
    size?: number;
    cached: boolean;
}

export interface ThirdPartyResource {
    domain: string;
    purpose: string;
    resources: Asset[];
}

export interface RoutingAnalysis {
    type: 'spa' | 'mpa' | 'hybrid';
    routes: Route[];
    navigationPattern: string;
}

export interface Route {
    path: string;
    component?: string;
    params?: string[];
    guards?: string[];
}

export interface StateAnalysis {
    stateManagement?: string;
    stores: StateStore[];
    globalState: boolean;
}

export interface StateStore {
    name: string;
    type: string;
    properties: string[];
}

export interface SecurityAnalysis {
    https: boolean;
    csp?: string;
    headers: SecurityHeader[];
    vulnerabilities: Vulnerability[];
    cookies: CookieInfo[];
}

export interface SecurityHeader {
    name: string;
    value: string;
    secure: boolean;
}

export interface Vulnerability {
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    recommendation: string;
}

export interface CookieInfo {
    name: string;
    secure: boolean;
    httpOnly: boolean;
    sameSite?: string;
}

export interface PerformanceMetrics {
    loadTime: number;
    domContentLoaded: number;
    firstPaint?: number;
    firstContentfulPaint?: number;
    largestContentfulPaint?: number;
    totalResources: number;
    totalSize: number;
}

export interface ExportOptions {
    format: 'markdown' | 'html' | 'pdf' | 'json';
    includeScreenshots: boolean;
    includeDiagrams: boolean;
    sections: string[];
}

export interface StorageData {
    analyses: AnalysisResult[];
    settings: UserSettings;
}

export interface UserSettings {
    autoAnalyze: boolean;
    analysisDepth: 'basic' | 'standard' | 'deep';
    defaultExportFormat: 'markdown' | 'html' | 'pdf' | 'json';
    includeScreenshots: boolean;
    theme: 'light' | 'dark' | 'auto';
}

export interface Message {
    type: 'ANALYZE' | 'ANALYSIS_COMPLETE' | 'EXPORT' | 'ERROR' | 'PROGRESS' | 'GET_NETWORK_DATA' | 'CLEAR_NETWORK_DATA';
    data?: unknown;
    error?: string;
}

export interface ProgressUpdate {
    stage: string;
    progress: number;
    message: string;
}

// Advanced Performance Analysis
export interface PerformanceProfile {
    coreWebVitals: CoreWebVitals;
    resourceTiming: ResourceTimingAnalysis;
    renderingMetrics: RenderingMetrics;
    performanceScore: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    recommendations: string[];
    bottlenecks: Bottleneck[];
}

export interface CoreWebVitals {
    lcp: number | null;
    fid: number | null;
    cls: number | null;
    ttfb: number | null;
    inp: number | null;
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

// SEO Analysis (placeholder for future implementation)
export interface SEOAnalysis {
    score: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    metaTags: any;
    structuredData: any;
    recommendations: string[];
}

// Accessibility Audit (placeholder for future implementation)
export interface AccessibilityAudit {
    score: number;
    wcagLevel: 'A' | 'AA' | 'AAA' | 'Fail';
    issues: any[];
    recommendations: string[];
}

// Build & Deployment Analysis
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

// Testing & Coverage Analysis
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

// Error Handling & Logging Analysis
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

// Placeholder types for new analyzers (will be properly typed when integrated)
export type AccessibilityAnalysis = any;
export type I18nAnalysis = any;
export type CompatibilityAnalysis = any;
export type CodeQualityAnalysis = any;
export type ComplianceAnalysis = any;
export type MetadataAnalysis = any;
