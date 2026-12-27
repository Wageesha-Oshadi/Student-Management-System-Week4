
const mysql = require('mysql2');
require('dotenv').config();

console.log("Using database:", process.env.DB_NAME);

// Create MySQL Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    ssl: {
        minVersion: 'TLSv1.2'
    },
    allowPublicKeyRetrieval: true
});

// Display Students Table
db.displayStudents = () => {
    const sql = 'SELECT * FROM students';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error retrieving students:', err.message);
        } else {
            console.log('\n========== STUDENTS DATABASE ==========');
            console.table(results);
            console.log('========================================\n');
        }
    });
};

// Check Database Connection
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('MySQL Database Connected Successfully!');

        db.displayStudents();
    }
});

module.exports = db;
