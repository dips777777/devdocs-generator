import { Library } from '../../types';
import Logger from '../../utils/logger';

/**
 * Third-party service categories
 */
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

/**
 * Detects third-party services and technologies
 */
class ThirdPartyAnalyzer {
    /**
     * Perform comprehensive third-party analysis
     */
    static analyze(): ThirdPartyAnalysis {
        Logger.time('Third-Party Analysis');

        const analytics = this.detectAnalytics();
        const advertising = this.detectAdvertising();
        const cdn = this.detectCDN();
        const chat = this.detectChat();
        const payments = this.detectPayments();
        const email = this.detectEmail();
        const errorTracking = this.detectErrorTracking();
        const hosting = this.detectHosting();
        const fonts = this.detectFonts();
        const videoPlayers = this.detectVideoPlayers();
        const maps = this.detectMaps();
        const social = this.detectSocial();
        const seo = this.detectSEO();
        const security = this.detectSecurity();
        const performance = this.detectPerformance();

        const total = analytics.length + advertising.length + cdn.length +
            chat.length + payments.length + email.length +
            errorTracking.length + hosting.length + fonts.length +
            videoPlayers.length + maps.length + social.length +
            seo.length + security.length + performance.length;

        Logger.timeEnd('Third-Party Analysis');

        return {
            analytics,
            advertising,
            cdn,
            chat,
            payments,
            email,
            errorTracking,
            hosting,
            fonts,
            videoPlayers,
            maps,
            social,
            seo,
            security,
            performance,
            total
        };
    }

    /**
     * Detect analytics services
     */
    private static detectAnalytics(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Google Analytics
        if (win.ga || win.gtag || win.google_tag_manager ||
            document.querySelector('script[src*="google-analytics.com"]') ||
            document.querySelector('script[src*="googletagmanager.com"]')) {
            services.push({ name: 'Google Analytics', purpose: 'Web Analytics' });
        }

        // Google Tag Manager
        if (win.google_tag_manager || win.dataLayer) {
            services.push({ name: 'Google Tag Manager', purpose: 'Tag Management' });
        }

        // Mixpanel
        if (win.mixpanel || document.querySelector('script[src*="mixpanel.com"]')) {
            services.push({ name: 'Mixpanel', purpose: 'Product Analytics' });
        }

        // Segment
        if (win.analytics || document.querySelector('script[src*="segment.com"]')) {
            services.push({ name: 'Segment', purpose: 'Customer Data Platform' });
        }

        // Amplitude
        if (win.amplitude || document.querySelector('script[src*="amplitude.com"]')) {
            services.push({ name: 'Amplitude', purpose: 'Product Analytics' });
        }

        // Hotjar
        if (win.hj || document.querySelector('script[src*="hotjar.com"]')) {
            services.push({ name: 'Hotjar', purpose: 'Behavior Analytics' });
        }

        // Adobe Analytics
        if (win.s_gi || document.querySelector('script[src*="omniture.com"]')) {
            services.push({ name: 'Adobe Analytics', purpose: 'Web Analytics' });
        }

        // Matomo (Piwik)
        if (win._paq || document.querySelector('script[src*="matomo"]')) {
            services.push({ name: 'Matomo', purpose: 'Web Analytics' });
        }

        // Heap Analytics
        if (win.heap || document.querySelector('script[src*="heap"]')) {
            services.push({ name: 'Heap', purpose: 'Product Analytics' });
        }

        // Plausible
        if (document.querySelector('script[src*="plausible.io"]')) {
            services.push({ name: 'Plausible', purpose: 'Privacy-Friendly Analytics' });
        }

        // Fathom
        if (document.querySelector('script[src*="fathom"]')) {
            services.push({ name: 'Fathom', purpose: 'Privacy-Friendly Analytics' });
        }

        return services;
    }

    /**
     * Detect advertising platforms
     */
    private static detectAdvertising(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Google Ads
        if (win.google_conversion_id || document.querySelector('script[src*="googleadservices.com"]')) {
            services.push({ name: 'Google Ads', purpose: 'Advertising' });
        }

        // Facebook Pixel
        if (win.fbq || document.querySelector('script[src*="connect.facebook.net"]')) {
            services.push({ name: 'Facebook Pixel', purpose: 'Advertising & Analytics' });
        }

        // LinkedIn Insight Tag
        if (win._linkedin_data_partner_ids || document.querySelector('script[src*="snap.licdn.com"]')) {
            services.push({ name: 'LinkedIn Insight', purpose: 'Advertising' });
        }

        // Twitter Pixel
        if (win.twq || document.querySelector('script[src*="static.ads-twitter.com"]')) {
            services.push({ name: 'Twitter Pixel', purpose: 'Advertising' });
        }

        // TikTok Pixel
        if (win.ttq || document.querySelector('script[src*="analytics.tiktok.com"]')) {
            services.push({ name: 'TikTok Pixel', purpose: 'Advertising' });
        }

        // Pinterest Tag
        if (win.pintrk || document.querySelector('script[src*="pintrk"]')) {
            services.push({ name: 'Pinterest Tag', purpose: 'Advertising' });
        }

        // Taboola
        if (win._tfa || document.querySelector('script[src*="taboola.com"]')) {
            services.push({ name: 'Taboola', purpose: 'Content Recommendation' });
        }

        // Outbrain
        if (win.outbrain || document.querySelector('script[src*="outbrain.com"]')) {
            services.push({ name: 'Outbrain', purpose: 'Content Recommendation' });
        }

        return services;
    }

    /**
     * Detect CDN providers
     */
    private static detectCDN(): Library[] {
        const services: Library[] = [];

        // Cloudflare
        if (document.querySelector('script[src*="cloudflare.com"], link[href*="cloudflare.com"]') ||
            document.querySelector('[data-cf-beacon]')) {
            services.push({ name: 'Cloudflare', purpose: 'CDN & Security' });
        }

        // Fastly
        if (document.querySelector('script[src*="fastly.net"], link[href*="fastly.net"]')) {
            services.push({ name: 'Fastly', purpose: 'CDN' });
        }

        // Akamai
        if (document.querySelector('script[src*="akamai"], link[href*="akamai"]')) {
            services.push({ name: 'Akamai', purpose: 'CDN' });
        }

        // AWS CloudFront
        if (document.querySelector('script[src*="cloudfront.net"], link[href*="cloudfront.net"]')) {
            services.push({ name: 'AWS CloudFront', purpose: 'CDN' });
        }

        // jsDelivr
        if (document.querySelector('script[src*="jsdelivr.net"], link[href*="jsdelivr.net"]')) {
            services.push({ name: 'jsDelivr', purpose: 'CDN' });
        }

        // unpkg
        if (document.querySelector('script[src*="unpkg.com"]')) {
            services.push({ name: 'unpkg', purpose: 'CDN' });
        }

        // cdnjs
        if (document.querySelector('script[src*="cdnjs.cloudflare.com"]')) {
            services.push({ name: 'cdnjs', purpose: 'CDN' });
        }

        return services;
    }

    /**
     * Detect chat widgets
     */
    private static detectChat(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Intercom
        if (win.Intercom || document.querySelector('script[src*="intercom"]')) {
            services.push({ name: 'Intercom', purpose: 'Customer Messaging' });
        }

        // Drift
        if (win.drift || document.querySelector('script[src*="drift.com"]')) {
            services.push({ name: 'Drift', purpose: 'Conversational Marketing' });
        }

        // Zendesk
        if (win.zE || document.querySelector('script[src*="zendesk.com"]')) {
            services.push({ name: 'Zendesk', purpose: 'Customer Support' });
        }

        // Crisp
        if (win.$crisp || document.querySelector('script[src*="crisp.chat"]')) {
            services.push({ name: 'Crisp', purpose: 'Live Chat' });
        }

        // Tawk.to
        if (win.Tawk_API || document.querySelector('script[src*="tawk.to"]')) {
            services.push({ name: 'Tawk.to', purpose: 'Live Chat' });
        }

        // LiveChat
        if (win.LiveChatWidget || document.querySelector('script[src*="livechatinc.com"]')) {
            services.push({ name: 'LiveChat', purpose: 'Live Chat' });
        }

        // HubSpot
        if (win.HubSpotConversations || document.querySelector('script[src*="hubspot.com"]')) {
            services.push({ name: 'HubSpot', purpose: 'CRM & Marketing' });
        }

        return services;
    }

    /**
     * Detect payment processors
     */
    private static detectPayments(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Stripe
        if (win.Stripe || document.querySelector('script[src*="stripe.com"]')) {
            services.push({ name: 'Stripe', purpose: 'Payment Processing' });
        }

        // PayPal
        if (win.paypal || document.querySelector('script[src*="paypal.com"]')) {
            services.push({ name: 'PayPal', purpose: 'Payment Processing' });
        }

        // Square
        if (win.Square || document.querySelector('script[src*="squareup.com"]')) {
            services.push({ name: 'Square', purpose: 'Payment Processing' });
        }

        // Braintree
        if (win.braintree || document.querySelector('script[src*="braintree"]')) {
            services.push({ name: 'Braintree', purpose: 'Payment Processing' });
        }

        // Razorpay
        if (win.Razorpay || document.querySelector('script[src*="razorpay.com"]')) {
            services.push({ name: 'Razorpay', purpose: 'Payment Processing' });
        }

        return services;
    }

    /**
     * Detect email services
     */
    private static detectEmail(): Library[] {
        const services: Library[] = [];

        // Mailchimp
        if (document.querySelector('script[src*="mailchimp.com"], form[action*="mailchimp.com"]')) {
            services.push({ name: 'Mailchimp', purpose: 'Email Marketing' });
        }

        // SendGrid
        if (document.querySelector('script[src*="sendgrid"]')) {
            services.push({ name: 'SendGrid', purpose: 'Email Delivery' });
        }

        // Mailgun
        if (document.querySelector('script[src*="mailgun"]')) {
            services.push({ name: 'Mailgun', purpose: 'Email Delivery' });
        }

        // ConvertKit
        if (document.querySelector('script[src*="convertkit.com"]')) {
            services.push({ name: 'ConvertKit', purpose: 'Email Marketing' });
        }

        return services;
    }

    /**
     * Detect error tracking services
     */
    private static detectErrorTracking(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Sentry
        if (win.Sentry || document.querySelector('script[src*="sentry"]')) {
            services.push({ name: 'Sentry', purpose: 'Error Tracking' });
        }

        // Rollbar
        if (win.Rollbar || win._rollbarConfig) {
            services.push({ name: 'Rollbar', purpose: 'Error Tracking' });
        }

        // Bugsnag
        if (win.Bugsnag || document.querySelector('script[src*="bugsnag"]')) {
            services.push({ name: 'Bugsnag', purpose: 'Error Tracking' });
        }

        // LogRocket
        if (win.LogRocket || document.querySelector('script[src*="logrocket"]')) {
            services.push({ name: 'LogRocket', purpose: 'Session Replay' });
        }

        // New Relic
        if (win.NREUM || document.querySelector('script[src*="newrelic.com"]')) {
            services.push({ name: 'New Relic', purpose: 'Application Monitoring' });
        }

        return services;
    }

    /**
     * Detect hosting providers
     */
    private static detectHosting(): Library[] {
        const services: Library[] = [];

        // Vercel
        if (document.querySelector('meta[name="x-vercel-id"]')) {
            services.push({ name: 'Vercel', purpose: 'Hosting Platform' });
        }

        // Netlify
        if (document.querySelector('meta[name="generator"][content*="Netlify"]')) {
            services.push({ name: 'Netlify', purpose: 'Hosting Platform' });
        }

        // GitHub Pages
        if (window.location.hostname.includes('github.io')) {
            services.push({ name: 'GitHub Pages', purpose: 'Static Hosting' });
        }

        // AWS
        if (document.querySelector('script[src*="amazonaws.com"]')) {
            services.push({ name: 'AWS', purpose: 'Cloud Platform' });
        }

        return services;
    }

    /**
     * Detect font services
     */
    private static detectFonts(): Library[] {
        const services: Library[] = [];

        // Google Fonts
        if (document.querySelector('link[href*="fonts.googleapis.com"]')) {
            services.push({ name: 'Google Fonts', purpose: 'Web Fonts' });
        }

        // Adobe Fonts (Typekit)
        if (document.querySelector('script[src*="typekit.net"], link[href*="typekit.net"]')) {
            services.push({ name: 'Adobe Fonts', purpose: 'Web Fonts' });
        }

        // Font Awesome
        if (document.querySelector('link[href*="fontawesome"], script[src*="fontawesome"]')) {
            services.push({ name: 'Font Awesome', purpose: 'Icon Font' });
        }

        return services;
    }

    /**
     * Detect video players
     */
    private static detectVideoPlayers(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // YouTube
        if (win.YT || document.querySelector('iframe[src*="youtube.com"]')) {
            services.push({ name: 'YouTube', purpose: 'Video Player' });
        }

        // Vimeo
        if (win.Vimeo || document.querySelector('iframe[src*="vimeo.com"]')) {
            services.push({ name: 'Vimeo', purpose: 'Video Player' });
        }

        // Wistia
        if (win.Wistia || document.querySelector('script[src*="wistia"]')) {
            services.push({ name: 'Wistia', purpose: 'Video Player' });
        }

        // Video.js
        if (win.videojs || document.querySelector('.video-js')) {
            services.push({ name: 'Video.js', purpose: 'HTML5 Video Player' });
        }

        return services;
    }

    /**
     * Detect map services
     */
    private static detectMaps(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Google Maps
        if (win.google?.maps || document.querySelector('script[src*="maps.googleapis.com"]')) {
            services.push({ name: 'Google Maps', purpose: 'Mapping Service' });
        }

        // Mapbox
        if (win.mapboxgl || document.querySelector('script[src*="mapbox"]')) {
            services.push({ name: 'Mapbox', purpose: 'Mapping Service' });
        }

        // Leaflet
        if (win.L?.map || document.querySelector('link[href*="leaflet"]')) {
            services.push({ name: 'Leaflet', purpose: 'Interactive Maps' });
        }

        return services;
    }

    /**
     * Detect social media integrations
     */
    private static detectSocial(): Library[] {
        const services: Library[] = [];
        const win = window as any;

        // Facebook SDK
        if (win.FB || document.querySelector('script[src*="connect.facebook.net/en_US/sdk.js"]')) {
            services.push({ name: 'Facebook SDK', purpose: 'Social Integration' });
        }

        // Twitter Widgets
        if (win.twttr || document.querySelector('script[src*="platform.twitter.com"]')) {
            services.push({ name: 'Twitter Widgets', purpose: 'Social Integration' });
        }

        // LinkedIn
        if (document.querySelector('script[src*="platform.linkedin.com"]')) {
            services.push({ name: 'LinkedIn', purpose: 'Social Integration' });
        }

        // AddThis
        if (win.addthis || document.querySelector('script[src*="addthis.com"]')) {
            services.push({ name: 'AddThis', purpose: 'Social Sharing' });
        }

        // ShareThis
        if (win.__sharethis__ || document.querySelector('script[src*="sharethis.com"]')) {
            services.push({ name: 'ShareThis', purpose: 'Social Sharing' });
        }

        return services;
    }

    /**
     * Detect SEO tools
     */
    private static detectSEO(): Library[] {
        const services: Library[] = [];

        // Yoast SEO
        if (document.querySelector('meta[name="generator"][content*="Yoast"]')) {
            services.push({ name: 'Yoast SEO', purpose: 'SEO Plugin' });
        }

        // Schema.org
        if (document.querySelector('script[type="application/ld+json"]')) {
            services.push({ name: 'Schema.org', purpose: 'Structured Data' });
        }

        return services;
    }

    /**
     * Detect security services
     */
    private static detectSecurity(): Library[] {
        const services: Library[] = [];

        // reCAPTCHA
        if (document.querySelector('script[src*="recaptcha"], .g-recaptcha')) {
            services.push({ name: 'reCAPTCHA', purpose: 'Bot Protection' });
        }

        // hCaptcha
        if (document.querySelector('script[src*="hcaptcha"], .h-captcha')) {
            services.push({ name: 'hCaptcha', purpose: 'Bot Protection' });
        }

        return services;
    }

    /**
     * Detect performance services
     */
    private static detectPerformance(): Library[] {
        const services: Library[] = [];

        // Cloudflare Web Analytics
        if (document.querySelector('script[src*="cloudflareinsights.com"]')) {
            services.push({ name: 'Cloudflare Web Analytics', purpose: 'Performance Monitoring' });
        }

        return services;
    }
}

export default ThirdPartyAnalyzer;
