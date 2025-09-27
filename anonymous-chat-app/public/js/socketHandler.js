class SocketHandler {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 1000;
        this.eventHandlers = new Map();
        this.pendingMessages = [];
    }

    connect() {
        try {
            this.socket = io({
                transports: ['websocket', 'polling'],
                upgrade: true,
                forceNew: false
            });

            this.setupEventHandlers();
            this.isConnected = true;
            
            console.log('🔌 Socket connection initiated');
        } catch (error) {
            console.error('❌ Socket connection failed:', error);
            this.handleConnectionError(error);
        }
    }

    setupEventHandlers() {
        this.socket.on('connect', () => {
            console.log('✅ Socket connected successfully');
            this.isConnected = true;
            this.reconnectAttempts = 0;
            this.reconnectDelay = 1000;
            this.emit('connected', { socketId: this.socket.id });
            this.processPendingMessages();
        });

        this.socket.on('disconnect', (reason) => {
            console.log('🔌 Socket disconnected:', reason);
            this.isConnected = false;
            this.emit('disconnected', { reason });
            
            if (reason === 'io server disconnect') {
                // Server intentionally disconnected, don't reconnect
                return;
            }
            
            this.attemptReconnect();
        });

        this.socket.on('connect_error', (error) => {
            console.error('❌ Socket connection error:', error);
            this.isConnected = false;
            this.emit('connection_error', { error: error.message });
            this.handleConnectionError(error);
        });

        this.socket.on('error', (error) => {
            console.error('❌ Socket error:', error);
            this.emit('socket_error', { error: error.message });
        });

        // Custom event handlers
        this.socket.on('newMessage', (message) => {
            this.emit('newMessage', message);
        });

        this.socket.on('userJoined', (data) => {
            this.emit('userJoined', data);
        });

        this.socket.on('userLeft', (data) => {
            this.emit('userLeft', data);
        });

        this.socket.on('userTyping', (data) => {
            this.emit('userTyping', data);
        });

        this.socket.on('userStopTyping', (data) => {
            this.emit('userStopTyping', data);
        });

        this.socket.on('groupJoined', (data) => {
            this.emit('groupJoined', data);
        });

        this.socket.on('onlineUsers', (data) => {
            this.emit('onlineUsers', data);
        });
    }

    on(event, handler) {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, []);
        }
        this.eventHandlers.get(event).push(handler);
    }

    off(event, handler) {
        if (this.eventHandlers.has(event)) {
            const handlers = this.eventHandlers.get(event);
            const index = handlers.indexOf(handler);
            if (index > -1) {
                handlers.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.eventHandlers.has(event)) {
            this.eventHandlers.get(event).forEach(handler => {
                try {
                    handler(data);
                } catch (error) {
                    console.error(`Error in event handler for ${event}:`, error);
                }
            });
        }
    }

    send(event, data) {
        if (this.isConnected && this.socket) {
            this.socket.emit(event, data);
        } else {
            // Store message for when connection is restored
            this.pendingMessages.push({ event, data });
            console.log(`📨 Message queued (${event}):`, data);
        }
    }

    processPendingMessages() {
        if (this.pendingMessages.length === 0) return;

        console.log(`📨 Processing ${this.pendingMessages.length} pending messages`);
        
        this.pendingMessages.forEach(({ event, data }) => {
            this.send(event, data);
        });
        
        this.pendingMessages = [];
    }

    joinGroup(groupName) {
        if (!groupName || typeof groupName !== 'string') {
            console.error('Invalid group name:', groupName);
            return;
        }

        this.send('joinGroup', groupName);
        console.log(`🚪 Joining group: ${groupName}`);
    }

    leaveGroup(groupName) {
        if (!groupName || typeof groupName !== 'string') {
            console.error('Invalid group name:', groupName);
            return;
        }

        this.send('leaveGroup', groupName);
        console.log(`🚪 Leaving group: ${groupName}`);
    }

    sendTyping(groupName, userName) {
        this.send('typing', { groupName, userName });
    }

    sendStopTyping(groupName) {
        this.send('stopTyping', { groupName });
    }

    getOnlineUsers(groupName) {
        this.send('getOnlineUsers', groupName);
    }

    attemptReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('❌ Max reconnection attempts reached');
            this.emit('reconnect_failed');
            return;
        }

        this.reconnectAttempts++;
        const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
        
        console.log(`🔄 Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        
        setTimeout(() => {
            if (!this.isConnected) {
                this.connect();
            }
        }, delay);
    }

    handleConnectionError(error) {
        this.emit('connection_error', { 
            error: error.message,
            reconnectAttempts: this.reconnectAttempts,
            maxReconnectAttempts: this.maxReconnectAttempts
        });

        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.attemptReconnect();
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
            this.reconnectAttempts = 0;
            console.log('🔌 Socket manually disconnected');
        }
    }

    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            socketId: this.socket?.id,
            reconnectAttempts: this.reconnectAttempts,
            maxReconnectAttempts: this.maxReconnectAttempts
        };
    }

    // Health check
    ping() {
        return new Promise((resolve, reject) => {
            if (!this.isConnected || !this.socket) {
                reject(new Error('Socket not connected'));
                return;
            }

            const startTime = Date.now();
            this.socket.emit('ping', () => {
                const latency = Date.now() - startTime;
                resolve(latency);
            });

            // Timeout after 5 seconds
            setTimeout(() => {
                reject(new Error('Ping timeout'));
            }, 5000);
        });
    }
}

// Create global instance
window.socketHandler = new SocketHandler();