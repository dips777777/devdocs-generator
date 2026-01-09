import { DOMAnalysis, ComponentNode, SemanticElement, HeadingStructure, FormAnalysis, FormField, AccessibilityInfo } from '../../types';
import Logger from '../../utils/logger';

/**
 * Analyzes DOM structure and extracts component hierarchy
 */
class DOMAnalyzer {
    /**
     * Perform complete DOM analysis
     */
    static analyze(): DOMAnalysis {
        Logger.time('DOM Analysis');

        const analysis: DOMAnalysis = {
            totalNodes: this.countNodes(document.body),
            depth: this.calculateDepth(document.body),
            semanticElements: this.analyzeSemanticElements(),
            componentHierarchy: this.buildComponentHierarchy(),
            headings: this.extractHeadings(),
            forms: this.analyzeForms(),
            accessibility: this.analyzeAccessibility()
        };

        Logger.timeEnd('DOM Analysis');
        return analysis;
    }

    /**
     * Count total DOM nodes
     */
    private static countNodes(element: Element): number {
        let count = 1;
        for (const child of Array.from(element.children)) {
            count += this.countNodes(child);
        }
        return count;
    }

    /**
     * Calculate maximum depth of DOM tree
     */
    private static calculateDepth(element: Element, currentDepth = 0): number {
        if (element.children.length === 0) {
            return currentDepth;
        }

        let maxDepth = currentDepth;
        for (const child of Array.from(element.children)) {
            const childDepth = this.calculateDepth(child, currentDepth + 1);
            maxDepth = Math.max(maxDepth, childDepth);
        }

        return maxDepth;
    }

    /**
     * Analyze semantic HTML5 elements usage
     */
    private static analyzeSemanticElements(): SemanticElement[] {
        const semanticTags = [
            'header', 'nav', 'main', 'article', 'section', 'aside',
            'footer', 'figure', 'figcaption', 'time', 'mark'
        ];

        const elements: SemanticElement[] = [];

        for (const tag of semanticTags) {
            const count = document.querySelectorAll(tag).length;
            if (count > 0) {
                elements.push({
                    tag,
                    count,
                    usage: this.getSemanticUsage(tag)
                });
            }
        }

        return elements;
    }

    /**
     * Get usage description for semantic element
     */
    private static getSemanticUsage(tag: string): string {
        const usageMap: Record<string, string> = {
            'header': 'Page or section header',
            'nav': 'Navigation links',
            'main': 'Main content area',
            'article': 'Self-contained content',
            'section': 'Thematic grouping',
            'aside': 'Sidebar or tangential content',
            'footer': 'Page or section footer',
            'figure': 'Self-contained media',
            'figcaption': 'Figure caption',
            'time': 'Date/time representation',
            'mark': 'Highlighted text'
        };

        return usageMap[tag] || 'Semantic element';
    }

    /**
     * Build component hierarchy (detect React, Vue, Angular components)
     */
    private static buildComponentHierarchy(): ComponentNode[] {
        const components: ComponentNode[] = [];

        // Detect React components
        const reactRoot = this.findReactRoot();
        if (reactRoot) {
            components.push(this.extractReactComponents(reactRoot));
        }

        // Detect Vue components
        const vueRoot = this.findVueRoot();
        if (vueRoot) {
            components.push(this.extractVueComponents(vueRoot));
        }

        // Detect Angular components
        const angularRoot = this.findAngularRoot();
        if (angularRoot) {
            components.push(this.extractAngularComponents(angularRoot));
        }

        // If no framework detected, create generic component tree
        if (components.length === 0) {
            components.push(this.extractGenericComponents(document.body));
        }

        return components;
    }

    /**
     * Find React root element
     */
    private static findReactRoot(): Element | null {
        // Look for React root markers
        const reactRoot = document.querySelector('[data-reactroot], #root, #app');
        if (reactRoot && (reactRoot as any)._reactRootContainer) {
            return reactRoot;
        }

        // Check for React fiber
        for (const key of Object.keys(document.body)) {
            if (key.startsWith('__react')) {
                return document.body;
            }
        }

        return null;
    }

    /**
     * Extract React component tree
     */
    private static extractReactComponents(element: Element): ComponentNode {
        const fiber = this.getReactFiber(element);

        if (fiber) {
            return this.buildReactComponentNode(fiber);
        }

        return {
            type: 'React',
            name: 'Root',
            children: []
        };
    }

    /**
     * Get React fiber from element
     */
    private static getReactFiber(element: any): any {
        for (const key of Object.keys(element)) {
            if (key.startsWith('__reactFiber') || key.startsWith('__reactInternalInstance')) {
                return element[key];
            }
        }
        return null;
    }

    /**
     * Build React component node from fiber
     */
    private static buildReactComponentNode(fiber: any): ComponentNode {
        const node: ComponentNode = {
            type: 'React',
            name: this.getComponentName(fiber),
            props: fiber.memoizedProps,
            children: []
        };

        // Traverse children
        let child = fiber.child;
        while (child) {
            node.children.push(this.buildReactComponentNode(child));
            child = child.sibling;
        }

        return node;
    }

    /**
     * Get component name from fiber
     */
    private static getComponentName(fiber: any): string {
        if (fiber.type) {
            if (typeof fiber.type === 'string') {
                return fiber.type;
            }
            if (fiber.type.name) {
                return fiber.type.name;
            }
            if (fiber.type.displayName) {
                return fiber.type.displayName;
            }
        }
        return 'Unknown';
    }

    /**
     * Find Vue root element
     */
    private static findVueRoot(): Element | null {
        const vueRoot = document.querySelector('[data-v-app], #app');
        if (vueRoot && (vueRoot as any).__vue__) {
            return vueRoot;
        }
        return null;
    }

    /**
     * Extract Vue component tree
     */
    private static extractVueComponents(element: Element): ComponentNode {
        const vueInstance = (element as any).__vue__;

        return {
            type: 'Vue',
            name: vueInstance?.$options?.name || 'Root',
            children: []
        };
    }

    /**
     * Find Angular root element
     */
    private static findAngularRoot(): Element | null {
        const angularRoot = document.querySelector('[ng-version]');
        return angularRoot;
    }

    /**
     * Extract Angular component tree
     */
    private static extractAngularComponents(element: Element): ComponentNode {
        return {
            type: 'Angular',
            name: element.tagName.toLowerCase(),
            children: []
        };
    }

    /**
     * Extract generic component structure
     */
    private static extractGenericComponents(element: Element, depth = 0): ComponentNode {
        const node: ComponentNode = {
            type: 'HTML',
            name: element.tagName.toLowerCase(),
            children: []
        };

        // Limit depth to prevent huge trees
        if (depth < 5) {
            for (const child of Array.from(element.children)) {
                if (child.children.length > 0 || this.isSignificantElement(child)) {
                    node.children.push(this.extractGenericComponents(child, depth + 1));
                }
            }
        }

        return node;
    }

    /**
     * Check if element is significant for component tree
     */
    private static isSignificantElement(element: Element): boolean {
        const significantTags = ['header', 'nav', 'main', 'article', 'section', 'aside', 'footer', 'form'];
        return significantTags.includes(element.tagName.toLowerCase()) ||
            element.id !== '' ||
            (typeof element.className === 'string' && element.className.includes('component'));
    }

    /**
     * Extract heading structure
     */
    private static extractHeadings(): HeadingStructure[] {
        const headings: HeadingStructure[] = [];
        const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');

        headingElements.forEach(heading => {
            headings.push({
                level: parseInt(heading.tagName.charAt(1)),
                text: heading.textContent?.trim() || '',
                id: heading.id || undefined
            });
        });

        return headings;
    }

    /**
     * Analyze forms
     */
    private static analyzeForms(): FormAnalysis[] {
        const forms: FormAnalysis[] = [];
        const formElements = document.querySelectorAll('form');

        formElements.forEach(form => {
            const fields: FormField[] = [];
            const inputs = form.querySelectorAll('input, select, textarea');

            inputs.forEach(input => {
                const element = input as HTMLInputElement;
                fields.push({
                    name: element.name || element.id || 'unnamed',
                    type: element.type || element.tagName.toLowerCase(),
                    required: element.required,
                    validation: element.pattern || undefined
                });
            });

            forms.push({
                id: form.id || undefined,
                action: form.action || undefined,
                method: form.method || 'get',
                fields
            });
        });

        return forms;
    }

    /**
     * Analyze accessibility features
     */
    private static analyzeAccessibility(): AccessibilityInfo {
        const ariaLabels = document.querySelectorAll('[aria-label], [aria-labelledby]').length;
        const altTexts = document.querySelectorAll('img[alt]').length;
        const landmarks = document.querySelectorAll('[role="banner"], [role="navigation"], [role="main"], [role="contentinfo"]').length;

        const issues: string[] = [];

        // Check for images without alt text
        const imagesWithoutAlt = document.querySelectorAll('img:not([alt])').length;
        if (imagesWithoutAlt > 0) {
            issues.push(`${imagesWithoutAlt} images missing alt text`);
        }

        // Check for form inputs without labels
        const inputsWithoutLabels = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])').length;
        if (inputsWithoutLabels > 0) {
            issues.push(`${inputsWithoutLabels} form inputs without labels`);
        }

        return {
            ariaLabels,
            altTexts,
            landmarks,
            issues
        };
    }
}

export default DOMAnalyzer;
