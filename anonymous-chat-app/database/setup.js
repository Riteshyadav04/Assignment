const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');
const logger = require('../utils/logger');

class DatabaseSetup {
  constructor() {
    this.connection = mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });
  }

  async runSetup() {
    try {
      logger.info('Starting database setup...');
      
      // Read schema file
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
      
      // Execute schema
      await this.executeQuery(schemaSQL);
      logger.info('✅ Database schema created successfully');
      
      // Read seeds file
      const seedsPath = path.join(__dirname, 'seeds.sql');
      const seedsSQL = fs.readFileSync(seedsPath, 'utf8');
      
      // Execute seeds
      await this.executeQuery(seedsSQL);
      logger.info('✅ Sample data inserted successfully');
      
      logger.info('🎉 Database setup completed successfully!');
      
    } catch (error) {
      logger.error('❌ Database setup failed:', error);
      throw error;
    } finally {
      this.connection.end();
    }
  }

  executeQuery(sql) {
    return new Promise((resolve, reject) => {
      this.connection.query(sql, (error, results) => {
        if (error) {
          reject(error);
        } else {
          resolve(results);
        }
      });
    });
  }
}

// Run setup if called directly
if (require.main === module) {
  const setup = new DatabaseSetup();
  setup.runSetup().catch(error => {
    console.error('Setup failed:', error);
    process.exit(1);
  });
}

module.exports = DatabaseSetup;