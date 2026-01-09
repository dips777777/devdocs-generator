import { UserSettings } from '../types';

/**
 * Secure storage wrapper for Chrome extension storage
 */
class StorageManager {
    private static readonly STORAGE_KEY = 'devdocs_data';
    private static readonly SETTINGS_KEY = 'devdocs_settings';

    /**
     * Get all stored analyses
     */
    static async getAnalyses() {
        try {
            const result = await chrome.storage.local.get(this.STORAGE_KEY);
            return result[this.STORAGE_KEY] || [];
        } catch (error) {
            console.error('Failed to retrieve analyses:', error);
            return [];
        }
    }

    /**
     * Save a new analysis
     */
    static async saveAnalysis(analysis: any) {
        try {
            const analyses = await this.getAnalyses();
            analyses.push(analysis);

            // Keep only last 50 analyses to prevent storage bloat
            const trimmed = analyses.slice(-50);

            await chrome.storage.local.set({
                [this.STORAGE_KEY]: trimmed
            });

            return true;
        } catch (error) {
            console.error('Failed to save analysis:', error);
            return false;
        }
    }

    /**
     * Clear all stored analyses
     */
    static async clearAnalyses() {
        try {
            await chrome.storage.local.remove(this.STORAGE_KEY);
            return true;
        } catch (error) {
            console.error('Failed to clear analyses:', error);
            return false;
        }
    }

    /**
     * Get user settings
     */
    static async getSettings(): Promise<UserSettings> {
        try {
            const result = await chrome.storage.local.get(this.SETTINGS_KEY);
            return result[this.SETTINGS_KEY] || this.getDefaultSettings();
        } catch (error) {
            console.error('Failed to retrieve settings:', error);
            return this.getDefaultSettings();
        }
    }

    /**
     * Save user settings
     */
    static async saveSettings(settings: Partial<UserSettings>) {
        try {
            const current = await this.getSettings();
            const updated = { ...current, ...settings };

            await chrome.storage.local.set({
                [this.SETTINGS_KEY]: updated
            });

            return true;
        } catch (error) {
            console.error('Failed to save settings:', error);
            return false;
        }
    }

    /**
     * Get default settings
     */
    private static getDefaultSettings(): UserSettings {
        return {
            autoAnalyze: false,
            analysisDepth: 'standard',
            defaultExportFormat: 'markdown',
            includeScreenshots: true,
            theme: 'auto'
        };
    }

    /**
     * Get storage usage info
     */
    static async getStorageInfo() {
        try {
            const bytes = await chrome.storage.local.getBytesInUse();
            const quota = chrome.storage.local.QUOTA_BYTES;

            return {
                used: bytes,
                total: quota,
                percentage: (bytes / quota) * 100
            };
        } catch (error) {
            console.error('Failed to get storage info:', error);
            return { used: 0, total: 0, percentage: 0 };
        }
    }
}

export default StorageManager;
