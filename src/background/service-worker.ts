import { Message } from '../types';
import StorageManager from '../utils/storage';
import Logger from '../utils/logger';

/**
 * Background service worker for Chrome extension
 */
class ServiceWorker {
    private static networkRequests: any[] = [];
    private static maxRequests = 1000;

    /**
     * Initialize service worker
     */
    static init() {
        Logger.log('Service worker initialized');

        // Listen for extension installation
        chrome.runtime.onInstalled.addListener(() => {
            this.onInstalled();
        });

        // Listen for messages
        chrome.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true; // Keep channel open for async response
        });

        // Intercept network requests
        this.setupNetworkInterception();

        // Setup context menu
        this.setupContextMenu();
    }

    /**
     * Setup context menu
     */
    private static setupContextMenu() {
        chrome.contextMenus.create({
            id: 'analyze-page',
            title: 'Analyze Page with DevDocs',
            contexts: ['page']
        }, () => {
            if (chrome.runtime.lastError) {
                // Ignore error if item already exists
            }
        });

        chrome.contextMenus.onClicked.addListener((info, tab) => {
            if (info.menuItemId === 'analyze-page' && tab?.id) {
                // Determine if we can open the popup or action
                // Since we can't programmatically open popup in MV3 easily from background without user interaction on the extension icon,
                // we will inject a notification script or just log for now.
                // However, usually users expect something to happen. 
                // We'll rely on the shortcut Alt+Shift+D for opening the UI.
                // For context menu, we could potentially send a message to content script to 'prepare' analysis.
                Logger.log('Context menu clicked');
            }
        });
    }

    /**
     * Handle extension installation
     */
    private static async onInstalled() {
        Logger.log('Extension installed');

        // Initialize default settings
        await StorageManager.saveSettings({
            autoAnalyze: false,
            analysisDepth: 'standard',
            defaultExportFormat: 'markdown',
            includeScreenshots: true,
            theme: 'auto'
        });
    }

    /**
     * Handle messages
     */
    private static async handleMessage(
        message: Message,
        _sender: chrome.runtime.MessageSender,
        sendResponse: (response: any) => void
    ) {
        try {
            switch (message.type) {
                case 'GET_NETWORK_DATA':
                    sendResponse({ data: this.networkRequests });
                    break;

                case 'CLEAR_NETWORK_DATA':
                    this.networkRequests = [];
                    sendResponse({ success: true });
                    break;

                case 'ANALYSIS_COMPLETE':
                    await this.handleAnalysisComplete(message.data);
                    sendResponse({ success: true });
                    break;

                case 'PROGRESS':
                    // Forward progress to popup if open
                    this.forwardToPopup(message);
                    sendResponse({ success: true });
                    break;

                default:
                    sendResponse({ error: 'Unknown message type' });
            }
        } catch (error) {
            Logger.error('Error handling message:', error);
            sendResponse({ error: String(error) });
        }
    }

    /**
     * Setup network request interception
     */
    private static setupNetworkInterception() {
        // Listen for completed requests
        chrome.webRequest.onCompleted.addListener(
            (details) => {
                this.captureRequest(details);
            },
            { urls: ['<all_urls>'] },
            ['responseHeaders', 'extraHeaders']
        );

        // Listen for before send headers (to capture request headers)
        chrome.webRequest.onBeforeSendHeaders.addListener(
            (details) => {
                this.captureRequestHeaders(details);
            },
            { urls: ['<all_urls>'] },
            ['requestHeaders', 'extraHeaders']
        );
    }

    /**
     * Capture network request
     */
    private static captureRequest(details: chrome.webRequest.WebResponseCacheDetails) {
        // Find existing request or create new one
        let request = this.networkRequests.find(r => r.requestId === details.requestId);

        if (!request) {
            request = {
                requestId: details.requestId,
                url: details.url,
                method: details.method,
                timestamp: details.timeStamp,
                type: details.type
            };
            this.networkRequests.push(request);
        }

        // Add response data
        request.statusCode = details.statusCode;
        request.responseHeaders = details.responseHeaders;

        // Extract resource size from Content-Length header
        if (details.responseHeaders) {
            const contentLength = details.responseHeaders.find(
                h => h.name.toLowerCase() === 'content-length'
            );
            if (contentLength && contentLength.value) {
                request.size = parseInt(contentLength.value, 10);
            }
        }

        // Limit stored requests to prevent memory issues
        if (this.networkRequests.length > this.maxRequests) {
            this.networkRequests.shift();
        }
    }

    /**
     * Capture request headers
     */
    private static captureRequestHeaders(details: chrome.webRequest.WebRequestHeadersDetails) {
        let request = this.networkRequests.find(r => r.requestId === details.requestId);

        if (!request) {
            request = {
                requestId: details.requestId,
                url: details.url,
                method: details.method,
                timestamp: details.timeStamp,
                type: details.type
            };
            this.networkRequests.push(request);
        }

        request.requestHeaders = details.requestHeaders;
    }

    /**
     * Handle completed analysis
     */
    private static async handleAnalysisComplete(data: any) {
        // Save analysis to storage
        await StorageManager.saveAnalysis(data);

        Logger.log('Analysis saved to storage');
    }

    /**
     * Forward message to popup
     */
    private static forwardToPopup(message: Message) {
        // Try to send to popup (will fail silently if popup is closed)
        chrome.runtime.sendMessage(message).catch(() => {
            // Popup not open, ignore
        });
    }
}

// Initialize service worker
ServiceWorker.init();
