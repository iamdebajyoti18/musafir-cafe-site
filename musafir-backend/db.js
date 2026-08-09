const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const DB_PATH = path.join(__dirname, "orders.db");
const db = new sqlite3.Database(DB_PATH);

// Create the orders table if it doesn't exist yet.
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      items TEXT NOT NULL,       -- JSON string: [{ name, qty, price }, ...]
      total INTEGER NOT NULL,    -- total in rupees
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
});

// --- Promise wrappers so server.js can use async/await instead of callbacks ---

function createOrder(items, total) {
  return new Promise((resolve, reject) => {
    const itemsJson = JSON.stringify(items);
    db.run(
      `INSERT INTO orders (items, total) VALUES (?, ?)`,
      [itemsJson, total],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
}

function getOrderById(id) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM orders WHERE id = ?`, [id], (err, row) => {
      if (err) return reject(err);
      if (!row) return resolve(null);
      resolve({ ...row, items: JSON.parse(row.items) });
    });
  });
}

function getAllOrders() {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM orders ORDER BY id DESC`, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows.map((r) => ({ ...r, items: JSON.parse(r.items) })));
    });
  });
}

module.exports = { createOrder, getOrderById, getAllOrders };
