class ChatApp {
    constructor() {
        this.isInitialized = false;
        this.config = {
            autoReconnect: true,
            maxReconnectAttempts: 5,
            enableSounds: true,
            enableNotifications: true,
            theme: 'light'
        };
    }

    async init() {
        if (this.isInitialized) return;

        try {
            console.log('🚀 Starting Anonymous Chat Application...');
            
            // Load configuration
            this.loadConfig();
            
            // Initialize components
            await this.initializeComponents();
            
            // Setup global error handling
            this.setupErrorHandling();
            
            // Setup service worker (if available)
            this.setupServiceWorker();
            
            this.isInitialized = true;
            console.log('✅ Chat application initialized successfully');
            
            // Show welcome message
            setTimeout(() => {
                ChatUtils.showNotification('Welcome to Anonymous Chat!', 'success', 2000);
            }, 1000);
            
        } catch (error) {
            console.error('❌ Failed to initialize chat application:', error);
            this.showFatalError('Failed to initialize application. Please refresh the page.');
        }
    }

    loadConfig() {
        const savedConfig = localStorage.getItem('chat_app_config');
        if (savedConfig) {
            try {
                this.config = { ...this.config, ...JSON.parse(savedConfig) };
            } catch (error) {
                console.warn('Failed to load saved configuration:', error);
            }
        }
        
        // Apply theme
        this.applyTheme(this.config.theme);
    }

    saveConfig() {
        try {
            localStorage.setItem('chat_app_config', JSON.stringify(this.config));
        } catch (error) {
            console.warn('Failed to save configuration:', error);
        }
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.config.theme = theme;
        this.saveConfig();
    }

    toggleTheme() {
        const newTheme = this.config.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
        ChatUtils.showNotification(`Switched to ${newTheme} theme`, 'info');
    }

    async initializeComponents() {
        // Initialize socket handler first
        socketHandler.connect();
        
        // Initialize chat manager
        chatManager.init();
        
        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Setup beforeunload handler
        this.setupBeforeUnload();
        
        // Check for updates
        this.checkForUpdates();
    }

    setupErrorHandling() {
        // Global error handler
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            this.logError(event.error);
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.logError(event.reason);
            event.preventDefault();
        });

        // Network status monitoring
        window.addEventListener('online', () => {
            console.log('🌐 Network connection restored');
            ChatUtils.showNotification('Network connection restored', 'success');
            socketHandler.connect();
        });

        window.addEventListener('offline', () => {
            console.log('🌐 Network connection lost');
            ChatUtils.showNotification('Network connection lost', 'warning');
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K: Focus search/group select
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                document.getElementById('groupSelect').focus();
            }
            
            // Ctrl/Cmd + /: Show keyboard shortcuts help
            if ((e.ctrlKey || e.metaKey) && e.key === '/') {
                e.preventDefault();
                this.showKeyboardShortcuts();
            }
            
            // Escape: Clear input or close modals
            if (e.key === 'Escape') {
                const activeElement = document.activeElement;
                if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA') {
                    activeElement.blur();
                }
            }
            
            // Ctrl/Cmd + Enter: Send message (alternative to Enter)
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                chatManager.sendMessage();
            }
        });
    }

    showKeyboardShortcuts() {
        const shortcuts = [
            { key: 'Ctrl/Cmd + K', action: 'Focus group selector' },
            { key: 'Ctrl/Cmd + /', action: 'Show this help' },
            { key: 'Enter', action: 'Send message' },
            { key: 'Ctrl/Cmd + Enter', action: 'Send message (alternative)' },
            { key: 'Escape', action: 'Clear focus' },
            { key: 'Ctrl/Cmd + S', action: 'Export chat (when available)' }
        ];

        const helpText = shortcuts.map(s => `${s.key}: ${s.action}`).join('\n');
        ChatUtils.showNotification('Keyboard Shortcuts:\n' + helpText, 'info', 5000);
    }

    setupBeforeUnload() {
        window.addEventListener('beforeunload', (event) => {
            // Save draft before leaving
            chatManager.saveDraft();
            
            // Notify if there are unsent messages
            const draft = document.getElementById('messageInput').value;
            if (draft.trim()) {
                event.preventDefault();
                event.returnValue = 'You have unsent messages. Are you sure you want to leave?';
                return event.returnValue;
            }
        });
    }

    async setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('✅ Service Worker registered:', registration);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('🔄 New service worker found:', newWorker);
                    
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateNotification();
                        }
                    });
                });
                
            } catch (error) {
                console.warn('❌ Service Worker registration failed:', error);
            }
        }
    }

    showUpdateNotification() {
        if (this.config.enableNotifications) {
            const notification = ChatUtils.showNotification(
                'New version available! Click to refresh.',
                'info',
                0 // No auto-dismiss
            );
            
            notification.style.cursor = 'pointer';
            notification.addEventListener('click', () => {
                window.location.reload();
            });
        }
    }

    async checkForUpdates() {
        try {
            const response = await fetch('/api/health');
            if (response.ok) {
                const data = await response.json();
                console.log('🏥 Health check:', data);
                
                // Check if server version matches expected version
                if (data.version && data.version !== this.config.expectedVersion) {
                    this.showUpdateNotification();
                }
            }
        } catch (error) {
            console.warn('Health check failed:', error);
        }
    }

    logError(error) {
        const errorLog = {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            error: {
                name: error.name,
                message: error.message,
                stack: error.stack
            }
        };
        
        console.error('Application error:', errorLog);
        
        // In a real app, you'd send this to an error tracking service
        // this.sendErrorToServer(errorLog);
    }

    showFatalError(message) {
        const errorHtml = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                color: white;
                text-align: center;
                padding: 20px;
            ">
                <div>
                    <h1 style="color: #ff6b6b; margin-bottom: 20px;">⚠️ Application Error</h1>
                    <p style="margin-bottom: 30px; font-size: 18px;">${message}</p>
                    <button onclick="window.location.reload()" style="
                        background: #075e54;
                        color: white;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 5px;
                        cursor: pointer;
                        font-size: 16px;
                    ">Refresh Page</button>
                </div>
            </div>
        `;
        
        document.body.innerHTML = errorHtml;
    }

    // Performance monitoring
    startPerformanceMonitoring() {
        if ('performance' in window) {
            // Monitor long tasks
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.duration > 50) { // 50ms threshold
                        console.warn('Long task detected:', entry);
                    }
                }
            });
            
            observer.observe({ entryTypes: ['longtask'] });
            
            // Monitor memory usage (if available)
            if ('memory' in performance) {
                setInterval(() => {
                    const memory = performance.memory;
                    if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.8) {
                        console.warn('High memory usage detected:', memory);
                    }
                }, 30000);
            }
        }
    }

    // Analytics (optional)
    trackEvent(category, action, label) {
        if (typeof gtag !== 'undefined') {
            gtag('event', action, {
                event_category: category,
                event_label: label
            });
        }
        
        console.log(`📊 Analytics: ${category} - ${action} - ${label}`);
    }

    // Utility methods for external access
    getStatus() {
        return {
            initialized: this.isInitialized,
            socket: socketHandler.getConnectionStatus(),
            currentGroup: chatManager.currentGroup,
            messageCount: chatManager.messages.length,
            onlineUsers: chatManager.onlineUsers.size,
            config: this.config
        };
    }

    disconnect() {
        socketHandler.disconnect();
        this.isInitialized = false;
        console.log('🔌 Chat application disconnected');
    }

    reconnect() {
        if (this.isInitialized) {
            socketHandler.connect();
            console.log('🔄 Attempting to reconnect...');
        }
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatApp = new ChatApp();
    window.chatApp.init();
    
    // Expose utility functions globally for debugging
    window.getChatStatus = () => window.chatApp.getStatus();
    window.exportChat = () => window.chatManager.exportChat();
    window.toggleTheme = () => window.chatApp.toggleTheme();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, reduce activity
        console.log('📄 Page hidden');
    } else {
        // Page is visible, resume normal activity
        console.log('📄 Page visible');
        if (window.chatApp && window.chatApp.isInitialized) {
            window.chatApp.reconnect();
        }
    }
});