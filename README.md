# PocketAuth Backend

This is a **Node.js + Express + MySQL backend** for user authentication with **OTP verification**.  
It uses **Zod schemas for validation**, **bcrypt for password hashing**, and **JWT for authentication**.  
The project is structured in **MVC architecture**.

---

## Project Structure

```bash
pockAuthBackEnd/
│
├── index.js 
├── package.json
├── .env 
├── config/
│ └── db.js 
├── controllers/
│ └── auth.controller.js
├── routes/
│ └── auth.routes.js 
├── models/
│ └── user.model.js 
├── schemas/
│ └── auth.schema.js
└── middlewares/
└── validate.js
```

---

## Requirements

- Node.js v18+  
- MySQL Server  
- npm  

---

## Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/pockAuthBackEnd.git
cd pockAuthBackEnd

```

```bash
npm install
```

## .env
```bash
DB_HOST=your_db_host_here
DB_USER=your_db_user_name_here
DB_PASSWORD=your_db_password_here
DB_NAME=your_db_name
JWT_SECRET=your_secrete_key
```
## create tables

```bash
-- Verified users
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fullName VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
```bash
-- Unverified users (OTP pending)
CREATE TABLE unverified_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fullName VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
## run server

```bash
npm run dev

```
## test endpoint

/register

```bash
{
  "fullName": "Mphatso Kenani",
  "phone": "0999123456",
  "password": "StrongPass123"
}




