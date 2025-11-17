const mysql = require("mysql2");
require("dotenv").config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 3306,
});

connection.connect((err) => {
  if (err) {
    console.error("❌ Error connecting to MySQL:", err.message);
    console.log("💡 Pastikan:");
    console.log("   - XAMPP MySQL sedang running");
    console.log('   - Database "money_tracker" sudah dibuat');
    return;
  }
  console.log("✅ Connected to MySQL database (XAMPP)");
});

module.exports = connection;
