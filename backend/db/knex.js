const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const knex = require('knex');

const db = knex({
  client: 'mysql2',
  connection: {
    // ใน Docker ต้องใช้ชื่อ host ว่า 'db' ตามชื่อ service
    host: process.env.DB_HOST || 'db', 
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rootpassword', // แก้จาก DB_PASS เป็น DB_PASSWORD
    database: process.env.DB_NAME || 'skills_db',
    port: Number(process.env.DB_PORT) || 3306,
    connectTimeout: 20000,
  },
  pool: { min: 0, max: 10, acquireTimeoutMillis: 30000 },
});

console.log('--- 🚀 DB Connection Info ---');
console.log('Target Host:', process.env.DB_HOST || 'db');
console.log('Database:', process.env.DB_NAME || 'skills_db');
console.log('-----------------------------');

module.exports = db;