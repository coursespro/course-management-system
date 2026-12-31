const path = require('path');
require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});
//importtingthe mysqlpromise library
const mysql = require('mysql2/promise');

// creating the mysqlconnecting pool

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    allowMultipleStatements: true,
});

// Export database connection pool
module.exports = pool;