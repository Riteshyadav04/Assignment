const mysql = require('mysql2');
const logger = require('../utils/logger');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'anonymous_chat',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  reconnect: true,
  charset: 'utf8mb4'
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Create promise wrapper
const promisePool = pool.promise();

// Test connection
promisePool.getConnection()
  .then(connection => {
    logger.info('✅ Connected to MySQL database successfully');
    connection.release();
  })
  .catch(error => {
    logger.error('❌ Database connection failed: ' + error.message);
    process.exit(1);
  });

// Handle pool errors
pool.on('error', (err) => {
  logger.error('Database pool error:', err);
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    logger.info('Database connection was closed. Reconnecting...');
  } else {
    throw err;
  }
});

module.exports = promisePool;