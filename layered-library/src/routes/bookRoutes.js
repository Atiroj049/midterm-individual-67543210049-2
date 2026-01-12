const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');

// GET all books
router.get('/', bookController.getAllBooks);

// GET book by ID
router.get('/:id', bookController.getBookById);

// POST - Create new book
router.post('/', bookController.createBook);

// PUT - Update book
router.put('/:id', bookController.updateBook);

// DELETE - Delete book
router.delete('/:id', bookController.deleteBook);

// POST - Borrow book
router.post('/:id/borrow', bookController.borrowBook);

// POST - Return book
router.post('/:id/return', bookController.returnBook);

module.exports = router;