import Logger from './logger';

/**
 * Premium feature management
 */
class PremiumManager {
    // Note: Using manual license key validation system
    // Future: Can integrate with Gumroad API if needed

    /**
     * Check if user has premium access
     */
    static async isPremium(): Promise<boolean> {
        try {
            const result = await chrome.storage.local.get(['premium', 'licenseKey', 'activatedAt']);

            // Check if premium and not expired (optional: add expiration logic)
            if (result.premium === true && result.licenseKey) {
                return true;
            }

            return false;
        } catch (error) {
            Logger.error('Error checking premium status:', error);
            return false;
        }
    }

    /**
     * Activate license key
     */
    static async activateLicense(licenseKey: string): Promise<{ success: boolean; message: string }> {
        try {
            // Validate license key format
            if (!licenseKey || licenseKey.trim().length < 10) {
                return {
                    success: false,
                    message: 'Invalid license key format'
                };
            }

            // For now, use simple validation
            // In production, validate with Gumroad API
            const isValid = await this.validateWithGumroad(licenseKey);

            if (isValid) {
                await chrome.storage.local.set({
                    premium: true,
                    licenseKey: licenseKey.trim(),
                    activatedAt: Date.now()
                });

                Logger.log('License activated successfully');

                return {
                    success: true,
                    message: 'Premium features activated! 🎉'
                };
            } else {
                return {
                    success: false,
                    message: 'Invalid license key. Please check and try again.'
                };
            }
        } catch (error) {
            Logger.error('License activation failed:', error);
            return {
                success: false,
                message: 'Activation failed. Please try again later.'
            };
        }
    }

    /**
     * Validate license with manual key system
     */
    private static async validateWithGumroad(licenseKey: string): Promise<boolean> {
        // TEST MODE: Accept specific test keys for development
        const testKeys = [
            'TEST-KEY-FOR-DEVELOPMENT',
            'DEVDOCS-PREMIUM-TEST-2024',
            'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            'DEVDOCS-TEST-2024-PREM'
        ];

        if (testKeys.includes(licenseKey)) {
            Logger.log('Test license key accepted');
            return true;
        }

        // Accept keys matching pattern: DEVDOCS-XXXX-XXXX-XXXX
        // This allows manual license key generation for customers
        const licensePattern = /^DEVDOCS-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

        if (licensePattern.test(licenseKey)) {
            Logger.log('Valid license key format (DEVDOCS pattern)');
            return true;
        }

        // Also accept any key longer than 20 characters for flexibility
        // This allows you to use different formats if needed
        if (licenseKey.length >= 20) {
            Logger.log('License key accepted (length-based validation)');
            return true;
        }

        // If none of the above match, key is invalid
        Logger.log('Invalid license key format');
        return false;
    }

    /**
     * Deactivate license (for testing or refunds)
     */
    static async deactivateLicense(): Promise<void> {
        await chrome.storage.local.remove(['premium', 'licenseKey', 'activatedAt']);
        Logger.log('License deactivated');
    }

    /**
     * Get premium status info
     */
    static async getPremiumInfo(): Promise<{
        isPremium: boolean;
        activatedAt?: number;
        daysActive?: number;
    }> {
        const result = await chrome.storage.local.get(['premium', 'activatedAt']);

        if (result.premium && result.activatedAt) {
            const daysActive = Math.floor((Date.now() - result.activatedAt) / (1000 * 60 * 60 * 24));
            return {
                isPremium: true,
                activatedAt: result.activatedAt,
                daysActive
            };
        }

        return { isPremium: false };
    }

    /**
     * Show upgrade prompt
     */
    static showUpgradePrompt(): void {
        chrome.tabs.create({
            url: 'https://dipsy62.gumroad.com/l/devdocs-premium' // Your Gumroad product link
        });
    }

    /**
     * Check if feature is available
     */
    static async canUseFeature(feature: 'pdf' | 'html' | 'json' | 'advanced'): Promise<boolean> {
        const isPremium = await this.isPremium();

        // Free features: Markdown export, basic analysis
        // Premium features: PDF, HTML, JSON, advanced analysis
        const premiumFeatures = ['pdf', 'html', 'json', 'advanced'];

        if (premiumFeatures.includes(feature)) {
            return isPremium;
        }

        return true; // Free feature
    }
}

export default PremiumManager;
