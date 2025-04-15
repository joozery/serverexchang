const mysql = require("mysql2");

// ✅ ใช้ createPool แทน createConnection
const pool = mysql.createPool({
  host: "145.223.21.117",
  user: "debian-sys-maint",
  password: "Str0ngP@ssw0rd!",
  database: "exchang",
  waitForConnections: true,
  connectionLimit: 10, // 👈 ตั้งได้ตามปริมาณ concurrent user
  queueLimit: 0
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL Pool connection failed:", err);
  } else {
    console.log("✅ Connected to MySQL using pool!");
    connection.release(); // คืน connection กลับ pool
  }
});

module.exports = pool;