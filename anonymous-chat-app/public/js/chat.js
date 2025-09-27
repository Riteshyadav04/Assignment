class ChatManager {
    constructor() {
        this.currentGroup = null;
        this.messages = [];
        this.typingUsers = new Map();
        this.typingTimeout = null;
        this.isTyping = false;
        this.onlineUsers = new Set();
        this.messageQueue = [];
        this.isProcessingQueue = false;
    }

    init() {
        this.setupEventListeners();
        this.loadGroups();
        this.setupAutoSave();
        console.log('💬 Chat manager initialized');
    }

    setupEventListeners() {
        // Socket events
        socketHandler.on('newMessage', (message) => {
            this.handleNewMessage(message);
        });

        socketHandler.on('userJoined', (data) => {
            this.handleUserJoined(data);
        });

        socketHandler.on('userLeft', (data) => {
            this.handleUserLeft(data);
        });

        socketHandler.on('userTyping', (data) => {
            this.handleUserTyping(data);
        });

        socketHandler.on('userStopTyping', (data) => {
            this.handleUserStopTyping(data);
        });

        socketHandler.on('groupJoined', (data) => {
            this.handleGroupJoined(data);
        });

        socketHandler.on('onlineUsers', (data) => {
            this.handleOnlineUsers(data);
        });

        socketHandler.on('connected', () => {
            this.handleSocketConnected();
        });

        socketHandler.on('disconnected', () => {
            this.handleSocketDisconnected();
        });

        // DOM events
        document.getElementById('groupSelect').addEventListener('change', (e) => {
            this.selectGroup(e.target.value);
        });

        document.getElementById('sendButton').addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        document.getElementById('messageInput').addEventListener('input', (e) => {
            this.handleInputChange(e.target.value);
        });

        document.getElementById('anonymousToggle').addEventListener('change', (e) => {
            this.handleAnonymousToggle(e.target.checked);
        });

        // Character count
        document.getElementById('messageInput').addEventListener('input', ChatUtils.debounce(() => {
            this.updateCharCount();
        }, 300));
    }

    async loadGroups() {
        try {
            const response = await fetch('/api/groups');
            if (!response.ok) throw new Error('Failed to load groups');
            
            const groups = await response.json();
            this.populateGroupSelect(groups);
        } catch (error) {
            console.error('Error loading groups:', error);
            ChatUtils.showNotification('Failed to load chat groups', 'error');
        }
    }

    populateGroupSelect(groups) {
        const select = document.getElementById('groupSelect');
        select.innerHTML = '<option value="">Choose a group...</option>';
        
        groups.forEach(group => {
            const option = document.createElement('option');
            option.value = group.group_name;
            option.textContent = group.group_name;
            select.appendChild(option);
        });
    }

    async selectGroup(groupName) {
        if (!groupName) {
            this.currentGroup = null;
            this.clearChat();
            this.updateUIState();
            return;
        }

        try {
            this.showLoadingState(true);
            this.currentGroup = groupName;
            
            // Join socket room
            socketHandler.joinGroup(groupName);
            
            // Load messages
            await this.loadGroupMessages(groupName);
            
            // Get online users
            socketHandler.getOnlineUsers(groupName);
            
            this.updateUIState();
            this.showLoadingState(false);
            
            console.log(`💬 Selected group: ${groupName}`);
        } catch (error) {
            console.error('Error selecting group:', error);
            ChatUtils.showNotification('Failed to load group messages', 'error');
            this.showLoadingState(false);
        }
    }

    async loadGroupMessages(groupName, page = 1) {
        try {
            const response = await fetch(`/api/messages/${encodeURIComponent(groupName)}?page=${page}&limit=50`);
            if (!response.ok) throw new Error('Failed to load messages');
            
            const data = await response.json();
            if (data.success) {
                this.messages = data.data.messages;
                this.renderMessages();
                this.updateMessageCount(data.data.pagination.totalMessages);
            }
        } catch (error) {
            throw error;
        }
    }

    renderMessages() {
        const container = document.getElementById('chatMessages');
        container.innerHTML = '';

        if (this.messages.length === 0) {
            container.innerHTML = `
                <div class="welcome-message">
                    <div class="welcome-icon">💬</div>
                    <h3>No messages yet</h3>
                    <p>Be the first to start the conversation in ${this.currentGroup}!</p>
                </div>
            `;
            return;
        }

        // Group messages by date
        const groupedMessages = this.groupMessagesByDate(this.messages);
        
        Object.keys(groupedMessages).forEach(date => {
            // Add date header
            const dateHeader = document.createElement('div');
            dateHeader.className = 'message-group-header';
            dateHeader.textContent = this.formatDateHeader(date);
            container.appendChild(dateHeader);

            // Add messages for this date
            groupedMessages[date].forEach(message => {
                const messageElement = this.createMessageElement(message);
                container.appendChild(messageElement);
            });
        });

        ChatUtils.scrollToBottom(container);
    }

    groupMessagesByDate(messages) {
        const groups = {};
        
        messages.forEach(message => {
            const date = new Date(message.created_at).toDateString();
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(message);
        });
        
        return groups;
    }

    formatDateHeader(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }

    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message received';
        messageDiv.dataset.messageId = message.id;

        const senderName = message.is_anonymous ? 'Anonymous' : message.sender_name;
        const timestamp = ChatUtils.formatTime(message.created_at);

        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-sender">${ChatUtils.sanitizeInput(senderName)}</div>
                <div class="message-text">${ChatUtils.sanitizeInput(message.message_text)}</div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;

        return messageDiv;
    }

    async sendMessage() {
        const input = document.getElementById('messageInput');
        const messageText = input.value.trim();

        if (!messageText || !this.currentGroup) return;

        if (!ChatUtils.isValidMessage(messageText)) {
            ChatUtils.showNotification('Message must be between 1 and 1000 characters', 'warning');
            return;
        }

        const isAnonymous = document.getElementById('anonymousToggle').checked;
        const senderName = isAnonymous ? 'Anonymous' : 
                          document.getElementById('userName').value.trim() || 'User';

        try {
            // Disable input while sending
            input.disabled = true;
            
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    sender_name: senderName,
                    message_text: messageText,
                    group_name: this.currentGroup,
                    is_anonymous: isAnonymous
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to send message');
            }

            // Clear input
            input.value = '';
            this.updateCharCount();
            this.stopTyping();

            const data = await response.json();
            console.log('✅ Message sent:', data);

        } catch (error) {
            console.error('Error sending message:', error);
            ChatUtils.showNotification('Failed to send message: ' + error.message, 'error');
            
            // Re-enable input
            input.disabled = false;
        } finally {
            input.disabled = false;
            input.focus();
        }
    }

    handleNewMessage(message) {
        if (message.group_name !== this.currentGroup) return;

        this.messages.push(message);
        
        const container = document.getElementById('chatMessages');
        const messageElement = this.createMessageElement(message);
        
        // Check if we need to add a date header
        const messageDate = new Date(message.created_at).toDateString();
        const lastMessage = this.messages[this.messages.length - 2];
        const lastMessageDate = lastMessage ? new Date(lastMessage.created_at).toDateString() : null;

        if (lastMessageDate !== messageDate) {
            const dateHeader = document.createElement('div');
            dateHeader.className = 'message-group-header';
            dateHeader.textContent = this.formatDateHeader(messageDate);
            container.appendChild(dateHeader);
        }

        container.appendChild(messageElement);
        ChatUtils.scrollToBottom(container);
        
        // Play notification sound (optional)
        this.playNotificationSound();
    }

    handleInputChange(text) {
        this.updateCharCount();
        
        if (text.trim() && this.currentGroup) {
            if (!this.isTyping) {
                this.startTyping();
            }
            this.resetTypingTimeout();
        } else {
            this.stopTyping();
        }
    }

    startTyping() {
        if (!this.currentGroup || this.isTyping) return;

        this.isTyping = true;
        const userName = document.getElementById('userName').value.trim() || 'Someone';
        socketHandler.sendTyping(this.currentGroup, userName);
    }

    stopTyping() {
        if (!this.isTyping) return;

        this.isTyping = false;
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
            this.typingTimeout = null;
        }
        socketHandler.sendStopTyping(this.currentGroup);
    }

    resetTypingTimeout() {
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
        }
        this.typingTimeout = setTimeout(() => {
            this.stopTyping();
        }, 2000);
    }

    handleUserTyping(data) {
        if (data.groupName !== this.currentGroup) return;

        this.typingUsers.set(data.userId, {
            userName: data.userName,
            timestamp: data.timestamp
        });

        this.updateTypingIndicator();
    }

    handleUserStopTyping(data) {
        this.typingUsers.delete(data.userId);
        this.updateTypingIndicator();
    }

    updateTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        const typingUsers = Array.from(this.typingUsers.values());
        
        if (typingUsers.length === 0) {
            indicator.classList.remove('active');
            return;
        }

        let message = '';
        if (typingUsers.length === 1) {
            message = `${typingUsers[0].userName} is typing...`;
        } else if (typingUsers.length === 2) {
            message = `${typingUsers[0].userName} and ${typingUsers[1].userName} are typing...`;
        } else {
            message = `${typingUsers.length} people are typing...`;
        }

        indicator.querySelector('span').textContent = message;
        indicator.classList.add('active');
    }

    handleUserJoined(data) {
        this.onlineUsers.add(data.userId);
        this.updateOnlineCount();
    }

    handleUserLeft(data) {
        this.onlineUsers.delete(data.userId);
        this.updateOnlineCount();
    }

    handleOnlineUsers(data) {
        this.onlineUsers = new Set(); // Reset and update from server
        this.updateOnlineCount(data.onlineCount);
    }

    updateOnlineCount(count = null) {
        const onlineCountElement = document.getElementById('onlineCount');
        const countToShow = count !== null ? count : this.onlineUsers.size;
        onlineCountElement.textContent = `${countToShow} online`;
    }

    updateMessageCount(count) {
        const messageCountElement = document.getElementById('messageCount');
        messageCountElement.textContent = `${count} messages`;
    }

    updateCharCount() {
        const input = document.getElementById('messageInput');
        const charCount = document.getElementById('charCount');
        const count = input.value.length;
        charCount.textContent = `${count}/1000`;
        
        // Add warning style if approaching limit
        if (count > 900) {
            charCount.style.color = '#ff9800';
        } else if (count > 990) {
            charCount.style.color = '#f44336';
        } else {
            charCount.style.color = '';
        }
    }

    handleAnonymousToggle(isAnonymous) {
        const userNameInput = document.getElementById('userName');
        const statusElement = document.getElementById('anonymousStatus');
        
        userNameInput.disabled = isAnonymous;
        statusElement.textContent = isAnonymous ? 'ON' : 'OFF';
        statusElement.className = isAnonymous ? 'status-on' : 'status-off';
        
        if (!isAnonymous) {
            userNameInput.focus();
        }
    }

    handleSocketConnected() {
        document.getElementById('connectionStatus').textContent = '● Connected';
        document.getElementById('connectionStatus').className = 'status-connected';
        
        if (this.currentGroup) {
            // Rejoin current group after reconnection
            socketHandler.joinGroup(this.currentGroup);
        }
    }

    handleSocketDisconnected() {
        document.getElementById('connectionStatus').textContent = '● Disconnected';
        document.getElementById('connectionStatus').className = 'status-disconnected';
    }

    handleGroupJoined(data) {
        console.log(`✅ Joined group: ${data.groupName}`);
        this.updateOnlineCount(data.onlineCount);
    }

    updateUIState() {
        const hasGroup = !!this.currentGroup;
        const messageInput = document.getElementById('messageInput');
        const sendButton = document.getElementById('sendButton');
        const userNameInput = document.getElementById('userName');

        messageInput.disabled = !hasGroup;
        sendButton.disabled = !hasGroup;
        userNameInput.disabled = !hasGroup || document.getElementById('anonymousToggle').checked;

        if (!hasGroup) {
            document.getElementById('onlineCount').textContent = '0 online';
            document.getElementById('messageCount').textContent = '0 messages';
        }
    }

    clearChat() {
        const container = document.getElementById('chatMessages');
        container.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-icon">💬</div>
                <h3>Welcome to Anonymous Chat</h3>
                <p>Select a group to start chatting anonymously!</p>
            </div>
        `;
    }

    showLoadingState(show) {
        const container = document.getElementById('chatMessages');
        if (show) {
            container.classList.add('loading');
        } else {
            container.classList.remove('loading');
        }
    }

    playNotificationSound() {
        // Simple notification sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            // Silent fail if audio is not supported
        }
    }

    setupAutoSave() {
        // Auto-save draft messages
        setInterval(() => {
            this.saveDraft();
        }, 30000); // Every 30 seconds
    }

    saveDraft() {
        const draft = document.getElementById('messageInput').value;
        if (draft.trim()) {
            localStorage.setItem('chat_draft', draft);
        }
    }

    loadDraft() {
        const draft = localStorage.getItem('chat_draft');
        if (draft) {
            document.getElementById('messageInput').value = draft;
            this.updateCharCount();
        }
    }

    clearDraft() {
        localStorage.removeItem('chat_draft');
        document.getElementById('messageInput').value = '';
        this.updateCharCount();
    }

    // Export chat history
    exportChat() {
        if (!this.currentGroup || this.messages.length === 0) {
            ChatUtils.showNotification('No messages to export', 'warning');
            return;
        }

        const chatData = {
            group: this.currentGroup,
            exportDate: new Date().toISOString(),
            messageCount: this.messages.length,
            messages: this.messages
        };

        const dataStr = JSON.stringify(chatData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `chat_export_${this.currentGroup}_${Date.now()}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
    }
}

// Create global instance
window.chatManager = new ChatManager();