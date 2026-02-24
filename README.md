# 🏛️ Gunaso — Citizen Grievance Redressal Portal

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=for-the-badge&logo=jsonwebtokens)
![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)

**A full-stack e-governance platform that empowers citizens to submit, track, and resolve local grievances — with role-based dashboards for officials and administrators.**

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [User Roles & Access Control](#-user-roles--access-control)
- [Default Credentials](#-default-credentials)

---

## 🌐 Overview

**Gunaso** ) is a citizen grievance redressal system built for local governments and municipalities. It provides a transparent, accountable workflow where:

- **Citizens** submit complaints with descriptions, categories, locations, and before-images.
- **Officials** review assigned complaints and update their status.
- **Administrators** manage the entire system — create officials, oversee all complaints, and delete records.

The platform enforces strict **Role-Based Access Control (RBAC)** at both the API and frontend levels.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📝 **Complaint Submission** | Citizens file grievances with category, location, description & photo evidence |
| 📊 **Citizen Dashboard** | Track the real-time status of submitted complaints |
| 🔍 **Official Review Panel** | Officials can update complaint status & add resolution notes |
| 🖼️ **Before / After Image Comparison** | Visual proof of issue resolution via Multer file uploads |
| 🛡️ **Role-Based Access Control** | Separate portals & API guards for Citizens, Officials, and Admins |
| 👮 **Admin Panel** | Admins can create official accounts, view all complaints, and delete records |
| 🔐 **JWT Authentication** | Stateless, token-based authentication with 8-hour expiry |
| 🔒 **Password Hashing** | Passwords secured with `bcryptjs` |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | React framework, SSR, routing |
| **React 19** | UI component library |
| **Vanilla CSS / CSS Modules** | Styling and theming |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express 5** | REST API server |
| **MongoDB + Mongoose** | Database & ODM |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **Multer** | Multipart file uploads (images) |
| **dotenv** | Environment variable management |
| **cors** | Cross-origin resource sharing |

---

## 📁 Project Structure

```
E-governance/
├── src/                          # Next.js frontend (App Router)
│   ├── app/
│   │   ├── page.js               # Home / Landing page
│   │   ├── login/                # Citizen login page
│   │   ├── signup/               # Citizen registration page
│   │   ├── dashboard/            # Citizen complaint dashboard
│   │   ├── submit/               # Complaint submission form
│   │   ├── admin/                # Admin panel
│   │   └── official/
│   │       └── login/            # Dedicated official login portal
│   └── components/
│       └── Navbar.js             # Global navigation bar
│
├── server/                       # Node.js + Express backend
│   ├── index.js                  # Main server file (all routes)
│   ├── db.js                     # MongoDB connection (Mongoose)
│   ├── models/
│   │   ├── User.js               # User schema (citizen / official)
│   │   └── Complaint.js          # Complaint schema
│   ├── uploads/                  # Multer file upload storage
│   └── .env                      # Server environment variables
│
├── public/                       # Static assets
├── package.json                  # Frontend dependencies
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **npm** or **yarn**

---

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd E-governance
```

---

### 2. Start the Backend Server

```bash
cd server
npm install
npm run dev        # Uses nodemon for hot-reloading
```

> The API server will start at **`http://localhost:5000`**

---

### 3. Start the Frontend

Open a new terminal from the project root:

```bash
npm install
npm run dev
```

> The Next.js app will start at **`http://localhost:3000`**

---

## 🔑 Environment Variables

Create a `.env` file inside the `server/` directory with the following variables:

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/gunaso

# Secret key for signing JWT tokens (use a long random string)
JWT_SECRET=your_super_secret_key_here

# Port for the Express server
PORT=5000
```

> ⚠️ **Never commit your `.env` file.** It is already listed in `.gitignore`.

---

## 📡 API Reference

All protected routes require the `Authorization: Bearer <token>` header.

### Auth Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/signup` | Public | Register a new citizen account |
| `POST` | `/api/auth/login` | Public | Citizen / Admin login |
| `POST` | `/api/auth/official-login` | Public | Dedicated official login |

### Complaint Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/complaints` | Protected | Fetch complaints (filtered by role) |
| `POST` | `/api/complaints` | Citizen only | Submit a new complaint (with optional image) |
| `PATCH` | `/api/complaints/:id/status` | Official / Admin | Update complaint status + upload after-image |
| `DELETE` | `/api/complaints/:id` | Admin only | Permanently delete a complaint |

### Admin Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/admin/officials` | Admin only | Create a new official account |

---

## 👥 User Roles & Access Control

The system enforces three distinct roles with separate access scopes:

```
┌─────────────┬──────────────────────────────────────────────────────────────┐
│   Role      │  Permissions                                                 │
├─────────────┼──────────────────────────────────────────────────────────────┤
│ 🧑 Citizen  │ Register, Login, Submit complaints, View own complaints      │
├─────────────┼──────────────────────────────────────────────────────────────┤
│ 👮 Official │ Login (official portal), View all complaints, Update status, │
│             │ Add resolution notes, Upload after-images                    │
├─────────────┼──────────────────────────────────────────────────────────────┤
│ 🛡️ Admin   │ Full access — All official permissions + Create officials,   │
│             │ Delete complaints, System-wide oversight                     │
└─────────────┴──────────────────────────────────────────────────────────────┘
```

> Officials **cannot** log in through the citizen portal, and citizens **cannot** access the official/admin panels.

---

## 🔐 Default Credentials

> ⚠️ **For development and testing only. Change these before deploying to production.**

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@city.gov` | `admin` |
| **Official** | *(created by Admin)* | *(set by Admin)* |
| **Citizen** | *(self-registered)* | *(set during signup)* |

---

## 📄 License

This project is licensed under the **ISC License**.

---

<div align="center">

Built with ❤️ for transparent and accountable local governance.
Created by Rizan Bhandari

</div>
