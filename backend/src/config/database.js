/**
 * Database Configuration - MySQL Connection Pool
 */
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'globetrotter_db',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
    waitForConnections: true,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

/**
 * Test database connection
 */
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('Database connection established');
        connection.release();
        return true;
    } catch (error) {
        console.error('Database connection failed:', error.message);
        throw error;
    }
}

/**
 * Execute a query with parameters
 */
async function query(sql, params = []) {
    try {
        const [results] = await pool.execute(sql, params);
        return results;
    } catch (error) {
        console.error('Query error:', error.message);
        throw error;
    }
}

/**
 * Execute a transaction
 */
async function transaction(callback) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

/**
 * Get a single row
 */
async function findOne(sql, params = []) {
    const results = await query(sql, params);
    return results[0] || null;
}

/**
 * Insert and return inserted ID
 */
async function insert(sql, params = []) {
    const [result] = await pool.execute(sql, params);
    return result.insertId;
}

/**
 * Update and return affected rows count
 */
async function update(sql, params = []) {
    const [result] = await pool.execute(sql, params);
    return result.affectedRows;
}

module.exports = {
    pool,
    query,
    findOne,
    insert,
    update,
    transaction,
    testConnection
};
