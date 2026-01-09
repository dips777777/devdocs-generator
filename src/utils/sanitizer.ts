/**
 * Data sanitizer to prevent XSS and ensure security
 */
class Sanitizer {
    /**
     * Sanitize HTML content
     */
    static sanitizeHTML(html: string): string {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    }

    /**
     * Sanitize URL
     */
    static sanitizeURL(url: string): string {
        try {
            const parsed = new URL(url);

            // Only allow http and https protocols
            if (!['http:', 'https:'].includes(parsed.protocol)) {
                return '';
            }

            return parsed.href;
        } catch {
            return '';
        }
    }

    /**
     * Sanitize object for safe storage
     */
    static sanitizeObject(obj: any): any {
        if (obj === null || obj === undefined) {
            return obj;
        }

        if (typeof obj === 'string') {
            return this.sanitizeString(obj);
        }

        if (typeof obj === 'number' || typeof obj === 'boolean') {
            return obj;
        }

        if (Array.isArray(obj)) {
            return obj.map(item => this.sanitizeObject(item));
        }

        if (typeof obj === 'object') {
            const sanitized: any = {};
            for (const [key, value] of Object.entries(obj)) {
                sanitized[this.sanitizeString(key)] = this.sanitizeObject(value);
            }
            return sanitized;
        }

        return String(obj);
    }

    /**
     * Sanitize string content
     */
    static sanitizeString(str: string): string {
        if (typeof str !== 'string') {
            return String(str);
        }

        return str
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
    }

    /**
     * Sanitize JSON data
     */
    static sanitizeJSON(data: any): string {
        try {
            const sanitized = this.sanitizeObject(data);
            return JSON.stringify(sanitized, null, 2);
        } catch (error) {
            console.error('Failed to sanitize JSON:', error);
            return '{}';
        }
    }

    /**
     * Remove sensitive data from analysis results
     */
    static removeSensitiveData(data: any): any {
        const sensitiveKeys = [
            'password',
            'token',
            'secret',
            'apikey',
            'api_key',
            'authorization',
            'auth',
            'credential',
            'private'
        ];

        const remove = (obj: any): any => {
            if (obj === null || obj === undefined) {
                return obj;
            }

            if (Array.isArray(obj)) {
                return obj.map(item => remove(item));
            }

            if (typeof obj === 'object') {
                const cleaned: any = {};
                for (const [key, value] of Object.entries(obj)) {
                    const lowerKey = key.toLowerCase();

                    // Skip sensitive keys
                    if (sensitiveKeys.some(sensitive => lowerKey.includes(sensitive))) {
                        cleaned[key] = '[REDACTED]';
                    } else {
                        cleaned[key] = remove(value);
                    }
                }
                return cleaned;
            }

            return obj;
        };

        return remove(data);
    }

    /**
     * Validate and sanitize file name
     */
    static sanitizeFileName(fileName: string): string {
        return fileName
            .replace(/[^a-z0-9_\-\.]/gi, '_')
            .replace(/_{2,}/g, '_')
            .substring(0, 200);
    }
}

export default Sanitizer;
