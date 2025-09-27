const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

class Logger {
  constructor() {
    this.logFile = path.join(logsDir, 'chat.log');
    this.errorFile = path.join(logsDir, 'error.log');
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  formatMessage(level, message, meta = {}) {
    return JSON.stringify({
      timestamp: this.getTimestamp(),
      level: level.toUpperCase(),
      message,
      ...meta,
      pid: process.pid
    });
  }

  writeToFile(file, data) {
    fs.appendFileSync(file, data + '\n', 'utf8');
  }

  info(message, meta = {}) {
    const logEntry = this.formatMessage('info', message, meta);
    console.log(`ℹ️  ${this.getTimestamp()} [INFO] ${message}`, meta);
    this.writeToFile(this.logFile, logEntry);
  }

  error(message, meta = {}) {
    const logEntry = this.formatMessage('error', message, meta);
    console.error(`❌ ${this.getTimestamp()} [ERROR] ${message}`, meta);
    this.writeToFile(this.errorFile, logEntry);
    this.writeToFile(this.logFile, logEntry);
  }

  warn(message, meta = {}) {
    const logEntry = this.formatMessage('warn', message, meta);
    console.warn(`⚠️  ${this.getTimestamp()} [WARN] ${message}`, meta);
    this.writeToFile(this.logFile, logEntry);
  }

  debug(message, meta = {}) {
    if (process.env.NODE_ENV === 'development') {
      const logEntry = this.formatMessage('debug', message, meta);
      console.debug(`🐛 ${this.getTimestamp()} [DEBUG] ${message}`, meta);
      this.writeToFile(this.logFile, logEntry);
    }
  }

  // Specialized loggers
  socket(event, socketId, meta = {}) {
    this.debug(`Socket ${event}`, { socketId, ...meta });
  }

  database(operation, table, meta = {}) {
    this.debug(`DB ${operation}`, { table, ...meta });
  }

  api(method, endpoint, statusCode, duration, meta = {}) {
    const level = statusCode >= 400 ? 'warn' : 'info';
    this[level](`API ${method} ${endpoint}`, { 
      statusCode, 
      duration: `${duration}ms`, 
      ...meta 
    });
  }
}

module.exports = new Logger();