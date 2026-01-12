# 🏛️ Architecture Documentation

## 📊 System Overview

ระบบ Library Management ใช้ **Layered Architecture (3-tier)** เพื่อแยกการสนใจ (Separation of Concerns) และทำให้ระบบง่ายต่อการบำรุงรักษา

```
┌─────────────────────────────────────────┐
│     PRESENTATION LAYER                  │
│  (Routes, Controllers, HTTP Handler)    │
├─────────────────────────────────────────┤
│     BUSINESS LAYER                      │
│  (Services, Validators, Logic Rules)    │
├─────────────────────────────────────────┤
│     DATA ACCESS LAYER                   │
│  (Repositories, Database Connection)    │
└─────────────────────────────────────────┘
```

## 🔀 Detailed Layer Description

### 1️⃣ **Presentation Layer** (Routes & Controllers)
**หน้าที่:**
- รับ HTTP Request จากผู้ใช้
- แกะข้อมูล (Parse) จาก Request Body, Query, Params
- เรียกใช้ Service เพื่อประมวลผล
- ส่ง HTTP Response กลับไปให้ผู้ใช้

**ไฟล์หลัก:**
- `src/routes/` - กำหนด URL Endpoints
- `src/controllers/` - จัดการ Logic ของแต่ละ Endpoint

**ตัวอย่าง:**
```
HTTP Request: POST /api/books
  ↓
Routes ปล่อยให้ Controller จัดการ
  ↓
Controller รับข้อมูลจาก Request
```

### 2️⃣ **Business Layer** (Services & Validators)
**หน้าที่:**
- ตรวจสอบความถูกต้องของข้อมูล (Validation)
- ประมวลผล Business Logic
- ปฏิบัติตามกฎทางธุรกิจ

**ไฟล์หลัก:**
- `src/services/` - ประมวลผล Logic หลัก
- `src/validators/` - ตรวจสอบข้อมูล

**ตัวอย่าง:**
```
Service.createBook(data)
  ↓
Validator.validateBookData(data)
  ↓
Validator: Check ISBN, Title, Author ถูกต้องหรือไม่
  ↓
ถ้าถูกต้อง → ส่งต่อให้ Repository
ถ้าผิด → ส่ง Error กลับ
```

### 3️⃣ **Data Access Layer** (Repositories & Database)
**หน้าที่:**
- ติดต่อกับฐานข้อมูล SQLite
- CRUD Operations (Create, Read, Update, Delete)
- SQL Queries ที่อยู่ในชั้นนี้เท่านั้น

**ไฟล์หลัก:**
- `src/repositories/` - Data Access Objects (DAOs)
- `db/database.sqlite` - SQLite Database File

**ตัวอย่าง:**
```
Repository.save(bookData)
  ↓
INSERT INTO books VALUES (...)
  ↓
Return: บันทึกสำเร็จ หรือ Error
```

---

## 🔄 Data Flow (Request-Response Cycle)

### สถานการณ์: สร้างหนังสือใหม่

```
1. USER
   └─→ POST /api/books { title, author, isbn }

2. ROUTES
   └─→ Receive HTTP Request
       └─→ Pass to Book Controller

3. CONTROLLER (Presentation Layer)
   └─→ bookController.create(req, res)
       ├─ Extract req.body
       ├─ Call bookService.createBook(data)
       └─ Send HTTP Response

4. SERVICE (Business Layer)
   └─→ bookService.createBook(data)
       ├─ Call validator.validateBook(data)
       │  └─ Check: title length, author exists, ISBN format
       ├─ If valid → Call bookRepository.save(data)
       ├─ If invalid → Throw ValidationError
       └─ Return result to Controller

5. VALIDATOR (Business Layer)
   └─→ Validate data according to business rules
       ├─ titleLength >= 3
       ├─ authorId exists in database
       ├─ ISBN format is correct
       └─ No duplicate ISBN

6. REPOSITORY (Data Access Layer)
   └─→ bookRepository.save(data)
       ├─ Generate SQL: INSERT INTO books (...)
       ├─ Execute query on SQLite
       ├─ Return: saved book object with ID
       └─ Or throw DatabaseError

7. DATABASE
   └─→ SQLite receives INSERT command
       ├─ Stores data in books table
       └─ Returns confirmation

8. RESPONSE FLOW (Reverse)
   └─→ Repository → Service → Controller → Routes → HTTP Response
       {
         "success": true,
         "data": { id, title, author, isbn },
         "message": "Book created successfully"
       }

9. USER
   └─→ Receive HTTP 200 OK with book data
```

---

## 🎯 Design Patterns ที่ใช้

### 1. **Repository Pattern**
**ประโยชน์:**
- แยก Database Logic ออกจาก Business Logic
- ง่ายต่อการ Testing (Mock Repository)
- ง่ายต่อการเปลี่ยนฐานข้อมูล

```
Service ← Repository ← Database
         (Abstraction)
```

### 2. **Service Pattern**
**ประโยชน์:**
- จัดกลุ่ม Business Logic
- ใช้ซ้ำได้ในหลาย Controller
- ง่ายต่อการ Unit Testing

### 3. **Validator Pattern**
**ประโยชน์:**
- ตรวจสอบข้อมูลก่อนเก็บ
- Rule ตรวจสอบอยู่ที่เดียว
- ลดบัก (Bug) จากข้อมูลไม่ถูกต้อง

### 4. **Middleware Pattern**
**ประโยชน์:**
- Error Handling แบบ Centralized
- ลดการ Try-Catch ซ้ำ ๆ
- Response Format ที่สม่ำเสมอ

---

## 🛡️ Error Handling Architecture

```
Request
  ↓
Try {
  Routes → Controller → Service → Repository → Database
}
Catch (Error) {
  Middleware Error Handler
    ├─ ValidationError → 400 Bad Request
    ├─ NotFoundError → 404 Not Found
    ├─ DatabaseError → 500 Internal Server Error
    └─ Other Error → 500 Internal Server Error
}
  ↓
Response {
  "success": false,
  "error": "Error message",
  "statusCode": 400
}
```

---

## 📚 File Structure & Responsibilities

```
src/
├── index.js
│   └─ Entry point, start Express server
│
├── routes/
│   ├─ bookRoutes.js      → Define /api/books endpoints
│   ├─ authorRoutes.js    → Define /api/authors endpoints
│   └─ memberRoutes.js    → Define /api/members endpoints
│
├── controllers/
│   ├─ bookController.js      → Handle book requests
│   ├─ authorController.js    → Handle author requests
│   └─ memberController.js    → Handle member requests
│
├── services/
│   ├─ bookService.js       → Book business logic
│   ├─ authorService.js     → Author business logic
│   └─ memberService.js     → Member business logic
│
├── validators/
│   ├─ bookValidator.js     → Validate book data
│   ├─ authorValidator.js   → Validate author data
│   └─ memberValidator.js   → Validate member data
│
├── repositories/
│   ├─ bookRepository.js       → Book CRUD operations
│   ├─ authorRepository.js     → Author CRUD operations
│   └─ memberRepository.js     → Member CRUD operations
│
├── models/
│   ├─ Book.js
│   ├─ Author.js
│   └─ Member.js
│
└── middleware/
    └─ errorHandler.js    → Centralized error handling
```

---

## 🔗 Dependencies Between Layers

```
Presentation Layer
    ↓ (calls)
Business Layer
    ↓ (calls)
Data Access Layer
    ↓ (calls)
Database

Note: Lower layers do NOT call upper layers
      This is a one-way dependency
```

---

## ✨ Benefits of This Architecture

| ประเด็น | Monolithic | Layered |
|---------|-----------|---------|
| **Code Organization** | ยุ่งเหยิง | ชัดเจน |
| **Maintainability** | ยาก | ง่าย |
| **Testability** | ยาก | ง่าย |
| **Reusability** | ต่ำ | สูง |
| **Scalability** | จำกัด | ดีกว่า |
| **Team Collaboration** | บ่อย Conflict | นัก ลด Conflict |

---

## 📝 Development Guidelines

1. **Controller** ควรเล็กแค่แกะข้อมูลและเรียก Service
2. **Service** ควรมี Business Logic เท่านั้น ไม่เกี่ยว Database
3. **Repository** ควรมี SQL Query และ Database Connection เท่านั้น
4. **Validator** ควรตรวจสอบ ไม่ควรแก้ไขข้อมูล
5. **Middleware** สำหรับ Error Handling และ Cross-cutting Concerns

---

**Architecture Pattern:** Layered Architecture (3-tier)  
**Language:** JavaScript (Node.js + Express)  
**Database:** SQLite  
**Last Updated:** [วันที่สร้าง]
