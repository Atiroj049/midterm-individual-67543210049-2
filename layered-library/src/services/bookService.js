const bookRepository = require('../repositories/bookRepository');

// ...existing code...

exports.getBookById = async (bookId) => {
    const book = await bookRepository.findById(bookId);
    if (!book) {
        throw new Error('Book not found');
    }
    return book;
};

exports.createBook = async (bookData) => {
    // ...existing code...
};

exports.updateBook = async (bookId, bookData) => {
    // ...existing code...
};

exports.deleteBook = async (bookId) => {
    // ...existing code...
};

// BORROW book
exports.borrowBook = async (bookId) => {
    const book = await bookRepository.findById(bookId);
    if (!book) {
        throw new Error('Book not found');
    }

    if (book.status === 'borrowed') {
        throw new Error('Book is already borrowed');
    }

    if (book.quantity <= 0) {
        throw new Error('No available copies');
    }

    // Update status to borrowed and decrease quantity
    const updatedBook = await bookRepository.updateStatus(bookId, 'borrowed', book.quantity - 1);
    return updatedBook;
};

// RETURN book
exports.returnBook = async (bookId) => {
    const book = await bookRepository.findById(bookId);
    if (!book) {
        throw new Error('Book not found');
    }

    if (book.status === 'available') {
        throw new Error('Book is not borrowed');
    }

    // Update status to available and increase quantity
    const updatedBook = await bookRepository.updateStatus(bookId, 'available', book.quantity + 1);
    return updatedBook;
};