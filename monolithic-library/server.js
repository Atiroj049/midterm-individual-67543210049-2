const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static('public')); // เชื่อมต่อกับไฟล์หน้าเว็บในโฟลเดอร์ public

const db = new sqlite3.Database('./library.db');

// สร้าง Table เริ่มต้น
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        isbn TEXT UNIQUE NOT NULL,
        status TEXT DEFAULT 'available'
    )`);
});

// --- API Endpoints (Monolithic Style) ---

// ดึงข้อมูลทั้งหมดและสถิติ
app.get('/api/books', (req, res) => {
    const { status } = req.query;
    let sql = 'SELECT * FROM books';
    if (status) sql += ` WHERE status = '${status}'`;

    db.all(sql, [], (err, books) => {
        db.get('SELECT COUNT(*) as total, SUM(CASE WHEN status="available" THEN 1 ELSE 0 END) as available FROM books', (err, stats) => {
            const total = stats.total || 0;
            const available = stats.available || 0;
            res.json({
                books: books || [],
                statistics: { total, available, borrowed: total - available }
            });
        });
    });
});

// ดึงข้อมูลเล่มเดียว (สำหรับปุ่ม Edit)
app.get('/api/books/:id', (req, res) => {
    db.get('SELECT * FROM books WHERE id = ?', [req.params.id], (err, row) => {
        if (!row) return res.status(404).json({ error: 'ไม่พบข้อมูล' });
        res.json(row);
    });
});

// เพิ่มหนังสือใหม่
app.post('/api/books', (req, res) => {
    const { title, author, isbn } = req.body;
    db.run('INSERT INTO books (title, author, isbn) VALUES (?, ?, ?)', [title, author, isbn], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

// แก้ไขข้อมูลหนังสือ (สำหรับการกด Save ในหน้า Edit)
app.put('/api/books/:id', (req, res) => {
    const { title, author, isbn } = req.body;
    db.run('UPDATE books SET title = ?, author = ?, isbn = ? WHERE id = ?', 
        [title, author, isbn, req.params.id], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: 'Success' });
    });
});

// ลบหนังสือ
app.delete('/api/books/:id', (req, res) => {
    db.run('DELETE FROM books WHERE id = ?', [req.params.id], () => res.json({ message: 'Deleted' }));
});

// รันบน Port 3001 เพื่อไม่ให้ชนกับเซิร์ฟเวอร์ Layered (Port 3000)
app.listen(3001, () => console.log('Monolith Server running on http://localhost:3001'));