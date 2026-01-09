import { AnalysisResult } from '../types';

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

/**
 * AI Service for generating insights
 * Currently uses rule-based logic to simulate AI responses.
 * Replace 'generateResponse' logic with actual API calls (OpenAI/Gemini) for real AI.
 */
class AIService {

    /**
     * Generate a response based on the analysis context and user query
     */
    static async generateResponse(context: AnalysisResult, query: string): Promise<string> {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const q = query.toLowerCase();

        // 1. Framework / Tech Stack Query
        if (q.includes('framework') || q.includes('technology') || q.includes('stack')) {
            const frameworks = context.framework.detected.join(', ') || 'No specific framework detected';
            const libs = context.framework.libraries.map(l => l.name).join(', ');
            return `Based on my analysis, this page is built using **${context.framework.primary || 'Vanilla JS'}**. \n\nI also detected the following technologies: ${frameworks}. \n\nLibraries in use: ${libs || 'None identified'}.`;
        }

        // 2. Security Query
        if (q.includes('secure') || q.includes('vulnerability') || q.includes('risk')) {
            const isSecure = context.security.https;
            const issues = context.security.vulnerabilities.length;

            let response = isSecure ? "✅ **HTTPS is enabled**, which is good foundation. " : "❌ **Warning: HTTPS is missing!** ";

            if (issues > 0) {
                response += `\n\nHowever, I found **${issues} potential vulnerabilities**: \n`;
                context.security.vulnerabilities.forEach(v => response += `- ${v.type} (${v.severity})\n`);
            } else {
                response += "\n\nI didn't detect any critical vulnerabilities in the frontend analysis.";
            }
            return response;
        }

        // 3. API / Network Query
        if (q.includes('api') || q.includes('endpoint') || q.includes('network')) {
            const count = context.network.apiEndpoints.length;
            if (count === 0) return "I haven't detected any distinct API calls yet. Try interacting with the page to capture network traffic.";

            const topApis = context.network.apiEndpoints.slice(0, 3).map(e => `\`${e.method} ${e.url}\``).join('\n');
            return `I've captured **${count} API endpoints**. Here are a few examples:\n\n${topApis}\n\n(Check the Dashboard for the full list)`;
        }

        // 4. Summarize
        if (q.includes('summarize') || q.includes('summary')) {
            return `**Analysis Summary for ${context.title}**\n\n` +
                `- **Tech**: ${context.framework.primary || 'Standard Web Technologies'}\n` +
                `- **Structure**: ${context.dom.totalNodes} DOM nodes, ${context.assets.totalSize} bytes of assets\n` +
                `- **Connectivity**: ${context.network.apiEndpoints.length} API endpoints detected\n` +
                `- **Security**: ${context.security.https ? 'Secure Connection' : 'Insecure Connection'}`;
        }

        // Default Fallback
        return "I can help you understand the technology stack, security posture, or API structure of this page. Try asking 'Summarize this page' or 'Is this site secure?'.";
    }
}

export default AIService;
