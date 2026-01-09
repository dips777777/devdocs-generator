import { UserSettings } from '../types';
import StorageManager from '../utils/storage';
import Logger from '../utils/logger';

/**
 * Options page controller
 */
class OptionsController {
    private analysisDepth: HTMLSelectElement;
    private autoAnalyze: HTMLInputElement;
    private defaultFormat: HTMLSelectElement;
    private includeScreenshots: HTMLInputElement;
    private theme: HTMLSelectElement;
    private saveBtn: HTMLButtonElement;
    private resetBtn: HTMLButtonElement;
    private toast: HTMLElement;

    constructor() {
        this.analysisDepth = document.getElementById('analysis-depth') as HTMLSelectElement;
        this.autoAnalyze = document.getElementById('auto-analyze') as HTMLInputElement;
        this.defaultFormat = document.getElementById('default-format') as HTMLSelectElement;
        this.includeScreenshots = document.getElementById('include-screenshots') as HTMLInputElement;
        this.theme = document.getElementById('theme') as HTMLSelectElement;
        this.saveBtn = document.getElementById('save-btn') as HTMLButtonElement;
        this.resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
        this.toast = document.getElementById('toast') as HTMLElement;

        this.init();
    }

    /**
     * Initialize options page
     */
    private async init() {
        // Load current settings
        await this.loadSettings();

        // Attach event listeners
        this.saveBtn.addEventListener('click', () => this.saveSettings());
        this.resetBtn.addEventListener('click', () => this.resetSettings());

        Logger.log('Options page initialized');
    }

    /**
     * Load settings from storage
     */
    private async loadSettings() {
        const settings = await StorageManager.getSettings();

        this.analysisDepth.value = settings.analysisDepth;
        this.autoAnalyze.checked = settings.autoAnalyze;
        this.defaultFormat.value = settings.defaultExportFormat;
        this.includeScreenshots.checked = settings.includeScreenshots;
        this.theme.value = settings.theme;
    }

    /**
     * Save settings to storage
     */
    private async saveSettings() {
        const settings: UserSettings = {
            analysisDepth: this.analysisDepth.value as any,
            autoAnalyze: this.autoAnalyze.checked,
            defaultExportFormat: this.defaultFormat.value as any,
            includeScreenshots: this.includeScreenshots.checked,
            theme: this.theme.value as any
        };

        const success = await StorageManager.saveSettings(settings);

        if (success) {
            this.showToast('Settings saved!');
            Logger.log('Settings saved', settings);
        } else {
            this.showToast('Failed to save settings');
        }
    }

    /**
     * Reset settings to defaults
     */
    private async resetSettings() {
        if (!confirm('Are you sure you want to reset all settings to defaults?')) {
            return;
        }

        const defaultSettings: UserSettings = {
            analysisDepth: 'standard',
            autoAnalyze: false,
            defaultExportFormat: 'markdown',
            includeScreenshots: true,
            theme: 'auto'
        };

        await StorageManager.saveSettings(defaultSettings);
        await this.loadSettings();
        this.showToast('Settings reset to defaults');

        Logger.log('Settings reset to defaults');
    }

    /**
     * Show toast notification
     */
    private showToast(message: string) {
        this.toast.textContent = message;
        this.toast.classList.remove('hidden');

        setTimeout(() => {
            this.toast.classList.add('hidden');
        }, 3000);
    }
}

// Initialize options page when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new OptionsController());
} else {
    new OptionsController();
}
