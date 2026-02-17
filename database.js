const mysql = require('mysql2');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '', // Default XAMPP MySQL password is empty
  port: 3306
};

const databaseName = 'kigali_innovation_db';
const tableName = 'clients';

// Create connection without database first
const connection = mysql.createConnection(dbConfig);

// Connect and create database and table
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    connection.connect((err) => {
      if (err) {
        console.error('Error connecting to MySQL:', err);
        reject(err);
        return;
      }
      console.log('Connected to MySQL server');

      // Create database if not exists
      connection.query(`CREATE DATABASE IF NOT EXISTS ${databaseName}`, (err) => {
        if (err) {
          console.error('Error creating database:', err);
          reject(err);
          return;
        }
        console.log(`Database '${databaseName}' created or already exists`);

        // Use the database
        connection.query(`USE ${databaseName}`, (err) => {
          if (err) {
            console.error('Error selecting database:', err);
            reject(err);
            return;
          }

          // Create clients table if not exists
          const createTableQuery = `
            CREATE TABLE IF NOT EXISTS ${tableName} (
              ID INT AUTO_INCREMENT PRIMARY KEY,
              Names VARCHAR(255) NOT NULL,
              Sex ENUM('Male', 'Female', 'Other') NOT NULL,
              Address VARCHAR(255),
              Phone VARCHAR(50),
              Email VARCHAR(255) UNIQUE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
          `;

          connection.query(createTableQuery, (err) => {
            if (err) {
              console.error('Error creating table:', err);
              reject(err);
              return;
            }
            console.log(`Table '${tableName}' created or already exists`);
            resolve(true);
          });
        });
      });
    });
  });
};

// Get a new connection with database selected
const getConnection = () => {
  return mysql.createConnection({
    ...dbConfig,
    database: databaseName
  });
};

module.exports = {
  initDatabase,
  getConnection,
  databaseName,
  tableName
};
