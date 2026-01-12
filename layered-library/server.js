const express = require('express');
const bookRoutes = require('./src/presentation/routes/bookRoutes');
const errorHandler = require('./src/presentation/middlewares/errorHandler');

const app = express();

app.use(express.json());
app.use(express.static('public'));

// เชื่อมต่อ Routes
app.use('/api/books', bookRoutes);

// Error handling ต้องอยู่ท้ายสุดเสมอ
app.use(errorHandler);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Library Management System running on http://localhost:${PORT}`);
});