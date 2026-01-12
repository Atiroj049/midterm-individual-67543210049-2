# 📚 Library Management System - Layered Architecture

## 👤 ข้อมูลนักศึกษา
- **ชื่อ-นามสกุล:** [อติโรจน์ กุหลั่น]
- **รหัสนักศึกษา:** [67543210049-2]
- **วิชา:** ENGSE207 Software Architecture
- **ปีการศึกษา:** 2567

## 🏗️ Architecture Style
**Layered Architecture (3-tier)**
- Presentation Layer (Routes & Controllers)
- Business Layer (Services & Validators)
- Data Access Layer (Repositories & Database)

## 📋 สรุปการ Refactor (Refactoring Summary)

### ❌ ปัญหาของ Monolithic (เดิม):

1. **Code ยุ่งเหยิง**
   - โค้ดทั้งหมด (HTTP, Business Logic, SQL) ปนกันอยู่ในไฟล์เดียว
   - ตัวอักษรหลายพันบรรทัดในไฟล์เดียว ยากต่อการอ่านและเข้าใจ

2. **ยากต่อการบำรุงรักษา (Maintainability)**
   - การแก้ไขจุดหนึ่งส่งผลกระทบต่อส่วนอื่นได้ง่าย
   - เพิ่มความเสี่ยงเมื่อต้องทำการเปลี่ยนแปลง

3. **ทำงานร่วมกันยาก (Collaboration)**
   - เกิด Git Conflict บ่อยเมื่อ Developer หลายคนแก้ไขไฟล์เดียวกัน
   - ประสิทธิภาพของทีมลดลง

4. **ไม่มี Separation of Concerns**
   - หน้าที่ของแต่ละส่วนไม่ชัดเจน
   - ยากต่อการ Unit Testing เพราะแต่ละส่วนพึ่งพาซึ่งกันและกัน

### ✅ วิธีแก้ไขด้วย Layered Architecture:

1. **แยก Layer ชัดเจน**
   - **Presentation:** จัดการ HTTP Request/Response และ Routing
   - **Business:** จัดการกฎทางธุรกิจและการตรวจสอบข้อมูล
   - **Data:** ติดต่อฐานข้อมูล

2. **ใช้ Repository Pattern**
   - แยกคำสั่ง SQL ออกจาก Business Logic
   - ง่ายต่อการเปลี่ยนฐานข้อมูล (SQLite → PostgreSQL)

3. **ใช้ Service & Validator**
   - ตรวจสอบความถูกต้องของข้อมูลก่อนลงฐานข้อมูล
   - นำกฎทางธุรกิจออกจาก Route

4. **Error Handling ที่ดีขึ้น**
   - จัดการข้อผิดพลาดผ่าน Middleware ที่จุดเดียว
   - Response Error ที่สม่ำเสมอและชัดเจน

## 🚀 วิธีการติดตั้งและรัน

### Prerequisites
- Node.js (v14 หรือสูงกว่า)
- npm (v6 หรือสูงกว่า)

### ขั้นตอนการติดตั้ง
```bash
# 1. Clone หรือ Download โปรเจกต์
cd midterm-individual-67543210049-2

# 2. ติดตั้ง Dependencies
npm install

# 3. รัน Server
npm start
```

### การใช้งาน
- เข้าใช้งานผ่าน `http://localhost:3000`
- API endpoints อยู่ที่ `/api/*`

### โครงสร้างโฟลเดอร์
```
project-root/
├── src/
│   ├── routes/          # HTTP Routes
│   ├── controllers/      # Controllers
│   ├── services/         # Business Logic
│   ├── validators/       # Validation
│   ├── repositories/     # Data Access
│   ├── models/           # Data Models
│   ├── middleware/       # Middleware & Error Handling
│   └── index.js          # Application Entry Point
├── db/
│   └── database.sqlite   # SQLite Database
├── package.json
└── README.md
```

## 📝 หมายเหตุ
- ระบบใช้ SQLite สำหรับเก็บข้อมูลตัวอักษร
- ทุกการเปลี่ยนแปลงข้อมูลจะผ่าน Validator และ Service
- Error Handling แบบ Centralized ผ่าน Middleware

---
**Last Updated:** [วันที่สร้าง]
