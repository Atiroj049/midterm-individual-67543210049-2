// Main Application Logic for Library Management
let currentFilter = 'all';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadBooks();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('add-btn').addEventListener('click', showAddModal);
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.target.dataset.filter;
            filterBooks(filter);
        });
    });
    
    document.querySelector('.close').addEventListener('click', closeModal);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('book-form').addEventListener('submit', handleSubmit);
}

// Load books
async function loadBooks(status = null) {
    try {
        showLoading();
        
        const data = await api.getAllBooks(status);
        
        displayBooks(data.books);
        updateStatistics(data.statistics);
        
        hideLoading();
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to load books: ' + error.message);
        hideLoading();
    }
}

// Display books
function displayBooks(books) {
    const container = document.getElementById('book-list');
    
    if (books.length === 0) {
        container.innerHTML = '<div class="no-books">📚 No books found</div>';
        return;
    }
    
    container.innerHTML = books.map(book => createBookCard(book)).join('');
}

// Create book card HTML
function createBookCard(book) {
    return `
        <div class="book-card">
            <h3>${escapeHtml(book.title)}</h3>
            <p class="author">👤 ${escapeHtml(book.author)}</p>
            <p class="isbn">🔖 ISBN: ${escapeHtml(book.isbn)}</p>
            <span class="status-badge status-${book.status}">
                ${book.status === 'available' ? '✅' : '📖'} ${book.status.toUpperCase()}
            </span>
            <div class="actions">
                ${book.status === 'available' 
                    ? `<button class="btn btn-success" onclick="borrowBook(${book.id})">Borrow</button>`
                    : `<button class="btn btn-warning" onclick="returnBook(${book.id})">Return</button>`
                }
                <button class="btn btn-secondary" onclick="editBook(${book.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteBook(${book.id})">Delete</button>
            </div>
        </div>
    `;
}

// Update statistics
function updateStatistics(stats) {
    document.getElementById('stat-available').textContent = stats.available;
    document.getElementById('stat-borrowed').textContent = stats.borrowed;
    document.getElementById('stat-total').textContent = stats.total;
}

// Filter books
function filterBooks(status) {
    currentFilter = status;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === status) {
            btn.classList.add('active');
        }
    });
    
    loadBooks(status === 'all' ? null : status);
}

// Show/hide loading
function showLoading() {
    document.getElementById('loading').style.display = 'block';
    document.getElementById('book-list').style.display = 'none';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('book-list').style.display = 'grid';
}

// Modal functions
function showAddModal() {
    document.getElementById('modal-title').textContent = 'Add New Book';
    document.getElementById('book-form').reset();
    document.getElementById('book-id').value = '';
    document.getElementById('book-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('book-modal').style.display = 'none';
}

// ฟังก์ชันบันทึกข้อมูลหนังสือ (สำหรับ Create/Update)
// ในไฟล์ public/js/app.js
async function handleSubmit(event) {
    event.preventDefault();
    
    // ดึงค่าตาม ID ที่มีจริงในหน้า HTML
    const id = document.getElementById('book-id').value; 
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const isbn = document.getElementById('isbn').value.trim();

    // ป๊อปอัพยืนยันก่อนบันทึกตามที่ขอ
    Swal.fire({
        title: id ? 'ยืนยันการแก้ไข?' : 'ยืนยันการเพิ่มหนังสือ?',
        text: "ตรวจสอบข้อมูลให้ถูกต้องก่อนกดบันทึก",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#667eea',
        confirmButtonText: 'ตกลง',
        cancelButtonText: 'ยกเลิก'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const bookData = { title, author, isbn };
                
                if (id) {
                    await api.updateBook(id, bookData); // แก้ไข
                    Swal.fire('สำเร็จ!', 'อัปเดตข้อมูลแล้ว', 'success');
                } else {
                    await api.createBook(bookData); // เพิ่มใหม่
                    Swal.fire('สำเร็จ!', 'เพิ่มหนังสือเรียบร้อย', 'success');
                }
                
                closeModal(); //
                loadBooks();  //
            } catch (error) {
                Swal.fire('บันทึกไม่สำเร็จ', error.message, 'error'); //
            }
        }
    });
}

// Borrow book
async function borrowBook(id) {
    Swal.fire({
        title: 'ยืนยันการยืม?',
        text: "คุณต้องการยืมหนังสือเล่มนี้ใช่หรือไม่",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#10b981', // สีเขียว
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'ตกลง, ยืมเลย',
        cancelButtonText: 'ยกเลิก'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await api.borrowBook(id);
                Swal.fire({
                    icon: 'success',
                    title: 'ยืมสำเร็จ!',
                    text: 'หนังสือถูกเปลี่ยนสถานะเป็น ยืมแล้ว',
                    timer: 1500,
                    showConfirmButton: false,
                    confirmButtonColor: '#10b981'
                });
                loadBooks(currentFilter === 'all' ? null : currentFilter);
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.message,
                    confirmButtonColor: '#ef4444'
                });
            }
        }
    });
}

// Return book
async function returnBook(id) {
    Swal.fire({
        title: 'ยืนยันการคืน?',
        text: "คุณต้องการคืนหนังสือเล่มนี้ใช่หรือไม่",
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#f59e0b', // สีส้ม
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'ตกลง, คืนหนังสือ',
        cancelButtonText: 'ยกเลิก'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await api.returnBook(id);
                Swal.fire({
                    icon: 'success',
                    title: 'คืนสำเร็จ!',
                    text: 'หนังสือพร้อมให้ผู้อื่นยืมต่อแล้ว',
                    timer: 1500,
                    showConfirmButton: false,
                    confirmButtonColor: '#f59e0b'
                });
                loadBooks(currentFilter === 'all' ? null : currentFilter);
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.message,
                    confirmButtonColor: '#ef4444'
                });
            }
        }
    });
}

// Edit book
// ในไฟล์ public/js/app.js
async function editBook(id) {
    try {
        const book = await api.getBookById(id); // ดึงข้อมูลจาก API
        
        // เซ็ตค่าลง Form (ใช้ ID ที่มีใน HTML ล่าสุดของคุณเท่านั้น)
        document.getElementById('modal-title').textContent = 'แก้ไขข้อมูลหนังสือ';
        document.getElementById('book-id').value = book.id;   // ช่อง hidden
        document.getElementById('title').value = book.title; // ช่อง title
        document.getElementById('author').value = book.author; // ช่อง author
        document.getElementById('isbn').value = book.isbn;   // ช่อง isbn
        
        // แสดง Modal
        document.getElementById('book-modal').style.display = 'flex';
        
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'ดึงข้อมูลล้มเหลว',
            text: error.message
        });
    }
}

async function deleteBook(id) {
    // 1. แสดงป๊อปอัพยืนยันกลางหน้าจอ
    Swal.fire({
        title: 'ยืนยันการลบหนังสือ?',
        text: "เมื่อลบแล้วจะไม่สามารถกู้คืนข้อมูลได้!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444', // สีแดงสำหรับปุ่มลบ
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'ใช่, ลบเลย',
        cancelButtonText: 'ยกเลิก'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                // 2. เรียก API เพื่อลบข้อมูล
                await api.deleteBook(id);
                
                // 3. แจ้งเตือนเมื่อสำเร็จ
                Swal.fire({
                    icon: 'success',
                    title: 'ลบสำเร็จ!',
                    text: 'ข้อมูลหนังสือถูกนำออกจากระบบแล้ว',
                    timer: 1500,
                    showConfirmButton: false
                });

                // 4. รีโหลดรายการหนังสือใหม่
                loadBooks(currentFilter === 'all' ? null : currentFilter);
                
            } catch (error) {
                // 5. แจ้ง Error (เช่น กรณีหนังสือถูกยืมอยู่ ห้ามลบ)
                Swal.fire({
                    icon: 'error',
                    title: 'ไม่สามารถลบได้',
                    text: error.message
                });
            }
        }
    });
}

// Escape HTML
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}