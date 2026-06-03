const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.MYSQLHOST,
  port: process.env.MYSQLPORT,
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD,
  database: process.env.MYSQLDATABASE,
  waitForConnection: true,
  connectionLimit: 10,
});

async function iniDB() {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS todos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      text TEXT NOT NULL,
      done BOOLEAN NOT NULL DEFAULT FALSE
    )`
  );
  console.log("table is ready");
}

iniDB();

app.get("/api/todos", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM todos");
  res.json(rows);
});

app.post("/api/todos", async (req, res) => {
  const { text } = req.body;
  if (!text || text.trim() === "") {
    return res.status(400).json({ error: "Text is required" });
  }

  const [result] = await pool.query(
    "INSERT INTO todos (text, done) VALUES (?, false)",
    [text.trim()]
  );
  const [rows] = await pool.query("SELECT * FROM todos WHERE id = ?", [
    result.insertId,
  ]);
  res.status(201).json(rows[0]);
});

app.put("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  const { text, done } = req.body;

  const [existing] = await pool.query("SELECT * FROM todos WHERE id = ?", [id]);
  if (existing.length === 0) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const updatedText = text !== undefined ? text.trim() : existing[0].text;
  const updatedDone = done !== undefined ? done : existing[0].done;

  if (updatedText === "") {
    return res.status(400).json({ error: "Text cannot be empty" });
  }

  await pool.query("UPDATE todos SET text = ?, done = ? WHERE id = ?", [
    updatedText,
    updatedDone,
    id,
  ]);
  const [rows] = await pool.query("SELECT * FROM todos WHERE id = ?", [id]);
  res.json(rows[0]);
});

app.delete("/api/todos/:id", async (req, res) => {
  const { id } = req.params;

  const [existing] = await pool.query("SELECT * FROM todos WHERE id = ?", [id]);
  if (existing.length === 0) {
    return res.status(404).json({ error: "Todo not found" });
  }

  await pool.query("DELETE FROM todos WHERE id = ?", [id]);
  res.json({ message: "Todo deleted" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
