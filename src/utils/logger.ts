/**
 * Logger utility for debugging
 * Disabled in production builds
 */
class Logger {
    private static isDevelopment = process.env.NODE_ENV !== 'production';

    static log(message: string, ...args: any[]) {
        if (this.isDevelopment) {
            console.log(`[DevDocs] ${message}`, ...args);
        }
    }

    static warn(message: string, ...args: any[]) {
        if (this.isDevelopment) {
            console.warn(`[DevDocs] ${message}`, ...args);
        }
    }

    static error(message: string, ...args: any[]) {
        // Always log errors, even in production
        console.error(`[DevDocs] ${message}`, ...args);
    }

    static group(label: string) {
        if (this.isDevelopment) {
            console.group(`[DevDocs] ${label}`);
        }
    }

    static groupEnd() {
        if (this.isDevelopment) {
            console.groupEnd();
        }
    }

    static time(label: string) {
        if (this.isDevelopment) {
            console.time(`[DevDocs] ${label}`);
        }
    }

    static timeEnd(label: string) {
        if (this.isDevelopment) {
            console.timeEnd(`[DevDocs] ${label}`);
        }
    }
}

export default Logger;
