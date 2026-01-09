import { AnalysisResult } from '../types';
import MarkdownGenerator from './markdown-generator';

/**
 * Generates HTML documentation from analysis results
 */
class HTMLGenerator {
    /**
     * Generate complete HTML documentation
     */
    static generate(analysis: AnalysisResult): string {
        const markdown = MarkdownGenerator.generate(analysis);

        // For now, we'll create a simple HTML wrapper
        // In a full implementation, you could use a markdown-to-HTML library
        const html = this.wrapInHTML(markdown, analysis);

        return html;
    }

    /**
     * Wrap content in HTML template
     */
    private static wrapInHTML(content: string, analysis: AnalysisResult): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Documentation: ${this.escapeHTML(analysis.title)}</title>
    <style>
        ${this.getStyles()}
    </style>
</head>
<body>
    <div class="container">
        <pre class="markdown-content">${this.escapeHTML(content)}</pre>
    </div>
</body>
</html>`;
    }

    /**
     * Get CSS styles
     */
    private static getStyles(): string {
        return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f5f5f5;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 40px 20px;
            background: white;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .markdown-content {
            white-space: pre-wrap;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.8;
        }

        @media print {
            body {
                background: white;
            }
            .container {
                box-shadow: none;
            }
        }
    `;
    }

    /**
     * Escape HTML special characters
     */
    private static escapeHTML(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

export default HTMLGenerator;
