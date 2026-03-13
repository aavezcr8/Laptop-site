const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root75",
    database: "laptop_shop"
});

db.connect(() => {
    console.log("Database connected ✅");
});

module.exports = db;
