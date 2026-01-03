
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
};

async function setup() {
    console.log('🚀 Starting database setup...\n');

    let connection;

    try {
        // Connect without database
        connection = await mysql.createConnection(config);
        console.log('✅ Connected to MySQL server');

        // Read and execute schema
        console.log('\n📋 Creating database schema...');
        const schemaPath = path.join(__dirname, '../../database/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Split by delimiter and execute
        const statements = schema.split(/;\s*$/m).filter(s => s.trim());

        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    await connection.query(statement);
                } catch (err) {
                    // Ignore delimiter and some specific errors
                    if (!err.message.includes('DELIMITER') &&
                        !err.message.includes('already exists')) {
                        console.warn(`Warning: ${err.message}`);
                    }
                }
            }
        }

        console.log('✅ Database schema created');

        // Read and execute seed data
        console.log('\n🌱 Seeding initial data...');
        const seedPath = path.join(__dirname, '../../database/seed.sql');
        const seed = fs.readFileSync(seedPath, 'utf8');

        await connection.query(seed);
        console.log('✅ Seed data inserted');

        console.log('\n✨ Database setup complete!');
        console.log(`
╔════════════════════════════════════════════╗
║   Database: ${process.env.DB_NAME || 'globetrotter_db'}
║   Host: ${config.host}:${config.port}
║   User: ${config.user}
╚════════════════════════════════════════════╝
        `);

    } catch (error) {
        console.error('❌ Setup failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

setup();
