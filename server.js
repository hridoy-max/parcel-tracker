const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// ======== DATABASE ========
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "parcel_tracking"
});

db.connect(err => {
  if (err) throw err;
  console.log("✅ Database connected");
});

// ======== CUSTOMER REGISTRATION ========
app.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ success: false, message: "All fields required" });

  const checkSql = "SELECT * FROM users WHERE username = ?";
  db.query(checkSql, [username], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error" });
    if (results.length > 0)
      return res.status(400).json({ success: false, message: "Username already exists" });

    const sql = "INSERT INTO users (username, password, role) VALUES (?, ?, 'customer')";
    db.query(sql, [username, password], (err2) => {
      if (err2) return res.status(500).json({ success: false, message: "DB Error" });
      res.json({ success: true, message: "Account created successfully" });
    });
  });
});

// ======== LOGIN API ========
app.post("/login", (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password)
    return res.status(400).json({ success: false, message: "Username & password required" });

  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
  db.query(sql, [username, password], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error" });

    if (results.length > 0) {
      const user = results[0];

      // Role check
      if (role && role !== user.role)
        return res.status(403).json({ success: false, message: "You are not allowed in this section!" });

      return res.json({ success: true, role: user.role, username: user.username });
    } else {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });
});

// ======== ADD PARCEL ========
app.post("/add", (req, res) => {
  const { tracking_no, sender_name, receiver_name, status, delivery_date, delivery_man, delivery_phone } = req.body;

  if (!tracking_no || !sender_name || !receiver_name || !status || !delivery_date || !delivery_man || !delivery_phone)
    return res.status(400).json({ message: "All fields required" });

  const sql = `
    INSERT INTO parcels (tracking_no, sender, receiver, status, delivery_date, delivery_man, delivery_phone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [tracking_no, sender_name, receiver_name, status, delivery_date, delivery_man, delivery_phone], (err) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    res.json({ success: true, message: "Parcel added successfully!" });
  });
});

// ======== TRACK PARCEL ========
app.get("/track/:tracking_no", (req, res) => {
  const trackingNo = req.params.tracking_no;
  const sql = "SELECT * FROM parcels WHERE tracking_no = ?";
  db.query(sql, [trackingNo], (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (result.length > 0) {
      res.json({
        success: true,
        tracking_no: result[0].tracking_no,
        sender: result[0].sender,
        receiver: result[0].receiver,
        status: result[0].status,
        delivery_date: result[0].delivery_date,
        delivery_man: result[0].delivery_man,
        delivery_phone: result[0].delivery_phone
      });
    } else {
      res.status(404).json({ success: false, message: "Parcel not found" });
    }
  });
});

// ======== DELETE PARCEL ========
app.delete("/delete", (req, res) => {
  const { tracking_no } = req.body;
  if (!tracking_no) return res.status(400).json({ message: "Tracking number required" });

  const sql = "DELETE FROM parcels WHERE tracking_no = ?";
  db.query(sql, [tracking_no], (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Parcel not found" });
    res.json({ success: true, message: "Parcel deleted successfully!" });
  });
});

// ======== UPDATE PARCEL ========
app.put("/update", (req, res) => {
  const { tracking_no, status, delivery_date, delivery_man, delivery_phone } = req.body;
  if (!tracking_no || !status || !delivery_date || !delivery_man || !delivery_phone)
    return res.status(400).json({ message: "All fields required" });

  const sql = `
    UPDATE parcels SET status = ?, delivery_date = ?, delivery_man = ?, delivery_phone = ?
    WHERE tracking_no = ?
  `;
  db.query(sql, [status, delivery_date, delivery_man, delivery_phone, tracking_no], (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Parcel not found" });
    res.json({ success: true, message: "Parcel updated successfully!" });
  });
});

// ======== START SERVER ========
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});
