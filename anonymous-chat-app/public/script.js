// Main entry point that combines all functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Anonymous Chat App Loading...');
    
    // Initialize socket handler
    if (typeof socketHandler !== 'undefined') {
        socketHandler.connect();
    } else {
        console.error('SocketHandler not found');
    }
    
    // Initialize chat manager
    if (typeof chatManager !== 'undefined') {
        chatManager.init();
    } else {
        console.error('ChatManager not found');
    }
    
    // Initialize main app
    if (typeof chatApp !== 'undefined') {
        chatApp.init();
    } else {
        console.error('ChatApp not found');
    }
    
    // Add global error handler
    window.addEventListener('error', function(e) {
        console.error('Global error:', e.error);
    });
    
    console.log('✅ Anonymous Chat App Loaded Successfully');
});