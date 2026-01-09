import { AnalysisResult, Message, ProgressUpdate } from '../types';
import MarkdownGenerator from '../generators/markdown-generator';
import HTMLGenerator from '../generators/html-generator';

import JSONGenerator from '../generators/json-generator';


/**
 * Modern Popup Controller
 */
class PopupController {
    // UI Elements
    private views = {
        empty: document.getElementById('state-empty')!,
        loading: document.getElementById('state-loading')!,
        results: document.getElementById('state-results')!
    };

    private elements = {
        analyzeBtn: document.getElementById('analyze-btn') as HTMLButtonElement,
        statusMessage: document.getElementById('status-message')!,
        progressFill: document.getElementById('progress-fill')!,
        smartSearch: document.getElementById('smart-search') as HTMLInputElement,
        searchResults: document.getElementById('search-results')!,
        dashContent: document.getElementById('dash-content')!,
        footer: document.getElementById('actions-footer')!,
        themeToggle: document.getElementById('theme-toggle')!,

        // Stats
        statFramework: document.getElementById('stat-framework')!,
        statApis: document.getElementById('stat-apis')!,
        statSecurity: document.getElementById('stat-security')!,

        // Assistant
        aiInput: document.getElementById('ai-input') as HTMLInputElement,
        aiSend: document.getElementById('ai-send')!,
        chatHistory: document.getElementById('chat-history')!,
        chips: document.querySelectorAll('.chip-btn'),

        // Privacy
        privacyGrade: document.getElementById('privacy-grade')!,
        privacyBar: document.getElementById('privacy-bar')!,
        privacyText: document.getElementById('privacy-text')!,
        privacyIssues: document.getElementById('privacy-issues')!,
        privacyTrackers: document.getElementById('privacy-trackers')!,
        clearDataBtn: document.getElementById('clear-data-btn')!,

        // JSON
        jsonPreview: document.getElementById('json-preview')!,
        copyJson: document.getElementById('copy-json')!
    };

    private currentAnalysis: AnalysisResult | null = null;

    constructor() {
        this.init();
    }

    private init() {
        // Event Listeners
        this.elements.analyzeBtn.addEventListener('click', () => this.startAnalysis());

        // Search
        this.elements.smartSearch?.addEventListener('input', (e) => {
            const query = (e.target as HTMLInputElement).value;
            this.handleSearch(query);
        });

        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });

        // Assistant
        this.elements.aiSend?.addEventListener('click', () => this.sendAiMessage());
        this.elements.aiInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendAiMessage();
        });
        this.elements.chips.forEach(chip => {
            chip.addEventListener('click', (e) => {
                const text = (e.target as HTMLElement).textContent;
                if (text) {
                    this.elements.aiInput.value = text;
                    this.sendAiMessage();
                }
            });
        });

        // JSON
        this.elements.copyJson?.addEventListener('click', () => {
            const text = this.elements.jsonPreview.textContent || '';
            navigator.clipboard.writeText(text);
            (this.elements.copyJson as HTMLElement).textContent = 'Copied!';
            setTimeout(() => (this.elements.copyJson as HTMLElement).textContent = 'Copy JSON', 2000);
        });

        // Exports
        document.getElementById('export-pdf')?.addEventListener('click', () => this.export('pdf'));
        document.getElementById('export-html')?.addEventListener('click', () => this.export('html'));
        document.getElementById('export-md')?.addEventListener('click', () => this.export('md'));
        document.getElementById('export-json')?.addEventListener('click', () => this.export('json'));

        // Theme Toggle
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Listen for messages
        chrome.runtime.onMessage.addListener((message: Message) => {
            if (message.type === 'PROGRESS') {
                this.updateProgress(message.data as ProgressUpdate);
            }
        });

        // Initialize Theme
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    private switchTab(e: Event) {
        const target = e.target as HTMLElement;
        const tabName = target.getAttribute('data-tab');

        // Update Buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        target.classList.add('active');

        // Update Content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.add('hidden'));
        document.getElementById(`tab-${tabName}`)?.classList.remove('hidden');
    }

    private async sendAiMessage() {
        if (!this.elements.aiInput.value.trim() || !this.currentAnalysis) return;

        const query = this.elements.aiInput.value.trim();
        this.elements.aiInput.value = '';

        // Add User Message
        this.addChatMessage('user', query);

        // Loading
        const loadingId = this.addChatMessage('assistant', 'Thinking...');

        // Get Response
        const { default: AIService } = await import('../services/ai-service');
        const response = await AIService.generateResponse(this.currentAnalysis, query);

        // Update Assistant Message
        const msgEl = document.getElementById(loadingId);
        if (msgEl) {
            msgEl.querySelector('.message-content')!.innerHTML = this.formatAiResponse(response);
        }
    }

    private addChatMessage(role: 'user' | 'assistant', text: string): string {
        const id = `msg-${Date.now()}`;
        const div = document.createElement('div');
        div.className = `chat-message ${role}`;
        div.id = id;
        div.innerHTML = `<div class="message-content">${text}</div>`;
        this.elements.chatHistory.appendChild(div);
        this.elements.chatHistory.scrollTop = this.elements.chatHistory.scrollHeight;
        return id;
    }

    private formatAiResponse(text: string): string {
        return text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    }

    private toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }

    private setState(state: 'empty' | 'loading' | 'results') {
        Object.values(this.views).forEach(el => el.classList.add('hidden'));
        this.views[state].classList.remove('hidden');

        if (state === 'results') {
            this.elements.footer.classList.remove('hidden');
        } else {
            this.elements.footer.classList.add('hidden');
        }
    }

    private async startAnalysis() {
        try {
            this.setState('loading');
            this.elements.chatHistory.innerHTML = ''; // Clear chat

            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab.id) throw new Error('No active tab');

            chrome.tabs.sendMessage(tab.id, { type: 'ANALYZE' }, (response) => {
                if (chrome.runtime.lastError) {
                    this.handleError('Connection failed. Refresh page.');
                    return;
                }
                if (response?.type === 'ANALYSIS_COMPLETE') {
                    this.handleComplete(response.data);
                } else if (response?.type === 'ERROR') {
                    this.handleError(response.error);
                }
            });
        } catch (e) {
            this.handleError(String(e));
        }
    }

    private handleComplete(data: AnalysisResult) {
        this.currentAnalysis = data;
        this.renderStats(data);
        this.renderSummary(data);
        this.renderPrivacy(data);

        // Populate JSON
        this.elements.jsonPreview.textContent = JSON.stringify(data, null, 2);

        this.setState('results');

        // Show initial welcome in chat
        this.addChatMessage('assistant', `Analysis complete! I found ${data.dom.totalNodes} elements and ${data.network.apiEndpoints.length} APIs. What would you like to know?`);
    }

    private async renderPrivacy(data: AnalysisResult) {
        const { default: PrivacyService } = await import('../services/privacy-service');
        const result = PrivacyService.calculateScore(data);

        // Grade
        this.elements.privacyGrade.textContent = result.grade;
        this.elements.privacyGrade.className = `grade-circle grade-${result.grade.toLowerCase()}`;

        // Bar
        this.elements.privacyBar.style.width = `${result.score}%`;
        this.elements.privacyText.textContent = `${result.score} / 100`;

        // Issues
        this.elements.privacyIssues.innerHTML = '';
        if (result.issues.length === 0) {
            const li = document.createElement('li');
            li.textContent = 'No privacy issues found.';
            li.className = 'text-success';
            this.elements.privacyIssues.appendChild(li);
        } else {
            result.issues.forEach(issue => {
                const li = document.createElement('li');
                li.textContent = issue;
                this.elements.privacyIssues.appendChild(li);
            });
        }

        // Trackers
        this.elements.privacyTrackers.innerHTML = '';
        if (result.trackers.length === 0) {
            this.elements.privacyTrackers.textContent = 'No known trackers detected.';
        } else {
            result.trackers.forEach(t => {
                const span = document.createElement('span');
                span.className = 'tracker-tag';
                span.textContent = t;
                this.elements.privacyTrackers.appendChild(span);
            });
        }
    }

    private renderStats(data: AnalysisResult) {
        this.elements.statFramework.textContent = data.framework.primary || 'N/A';
        this.elements.statApis.textContent = data.network.apiEndpoints.length.toString();
        this.elements.statSecurity.textContent = data.security.https ? 'Secure' : 'Insecure';

        // Color coding
        this.elements.statSecurity.className = 'stat-value ' +
            (data.security.https ? 'text-success' : 'text-danger');
    }

    private renderSummary(data: AnalysisResult) {
        const summary = document.getElementById('quick-info')!;
        summary.innerHTML = `
            <div class="detail-row">
                <span class="dt-label">Title</span>
                <span class="dt-val">${data.title.substring(0, 30)}...</span>
            </div>
            <div class="detail-row">
                <span class="dt-label">Assets</span>
                <span class="dt-val">${data.assets.totalSize} bytes</span>
            </div>
            <div class="detail-row">
                <span class="dt-label">DOM Nodes</span>
                <span class="dt-val">${data.dom.totalNodes}</span>
            </div>
        `;
    }

    private handleSearch(query: string) {
        if (!this.currentAnalysis) return;
        const term = query.toLowerCase();

        if (term.length < 2) {
            this.elements.searchResults.classList.add('hidden');
            this.elements.dashContent.classList.remove('hidden');
            return;
        }

        this.elements.dashContent.classList.add('hidden');
        this.elements.searchResults.classList.remove('hidden');
        this.elements.searchResults.innerHTML = '';

        const hits: string[] = [];

        // Search Endpoints
        this.currentAnalysis.network.apiEndpoints.forEach(ep => {
            if (ep.url.toLowerCase().includes(term)) {
                hits.push(`<div class="result-item">
                    <div class="result-type text-accent">API Endpoint</div>
                    <div>${ep.method} ${ep.url}</div>
                </div>`);
            }
        });

        // Search Routes
        this.currentAnalysis.routing.routes.forEach(r => {
            if (r.path.toLowerCase().includes(term)) {
                hits.push(`<div class="result-item">
                    <div class="result-type text-success">Route</div>
                    <div>${r.path}</div>
                </div>`);
            }
        });

        // Search Assets
        this.currentAnalysis.assets.scripts.forEach(s => {
            if (s.url.toLowerCase().includes(term)) {
                hits.push(`<div class="result-item">
                    <div class="result-type">Script</div>
                    <div>${s.url.split('/').pop()}</div>
                </div>`);
            }
        });

        if (hits.length === 0) {
            this.elements.searchResults.innerHTML = '<div class="text-muted" style="text-align:center; padding:20px;">No results found</div>';
        } else {
            this.elements.searchResults.innerHTML = hits.join('');
        }
    }

    private updateProgress(data: ProgressUpdate) {
        this.elements.statusMessage.textContent = data.message;
        this.elements.progressFill.style.width = `${data.progress}%`;
    }

    private handleError(msg: string) {
        this.elements.statusMessage.textContent = msg;
        this.elements.statusMessage.style.color = 'var(--danger)';
    }

    private async export(type: 'pdf' | 'html' | 'md' | 'json') {
        if (!this.currentAnalysis) return;

        try {
            switch (type) {
                case 'pdf':
                    // Lazy load PDF Generator
                    const { default: PDFGenerator } = await import('../generators/pdf-generator');
                    const pdf = await PDFGenerator.generate(this.currentAnalysis);
                    this.download(pdf, 'report.pdf');
                    break;
                case 'html':
                    const html = HTMLGenerator.generate(this.currentAnalysis);
                    this.download(new Blob([html], { type: 'text/html' }), 'report.html');
                    break;
                case 'md':
                    const md = MarkdownGenerator.generate(this.currentAnalysis);
                    this.download(new Blob([md], { type: 'text/markdown' }), 'report.md');
                    break;
                case 'json':
                    const json = JSONGenerator.generate(this.currentAnalysis);
                    this.download(new Blob([json], { type: 'application/json' }), 'report.json');
                    break;
            }
        } catch (e) {
            console.error(e);
            alert('Export failed');
        }
    }

    private download(blob: Blob, filename: string) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
}

new PopupController();
