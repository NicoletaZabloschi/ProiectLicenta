// MySQL connection pool
import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "ServAuto2026",
  database: "servauto",

  timezone: "local",
  dateStrings: true
});

export default pool;