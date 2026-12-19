# SolView — Full-Stack Clipper & Creator Marketplace (MEAN Stack)

SolView is a full-stack marketplace for clippers and content creators built with **Angular 20**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**, featuring **JWT authentication** and **two user roles (`admin` and `user`)**.

---

## Features & Role-Based Access

### Regular User (`role: 'user'`)
- Sign up, sign in, and manage profile settings (display name, handle, bio, avatar color, subscription plan).
- Browse, search, filter, and sort marketplace listings (`/explore`).
- View listing details, submit star ratings & reviews, and purchase services/courses/communities (`/product/:id`).
- Access the Creator Dashboard (`/dashboard`):
  - Live earnings overview, 6-month revenue chart, and recent sales.
  - Full CRUD for personal products (create, edit, publish/draft toggle, delete).
  - Track both **My Sales** and **My Purchases**.
  - Publish and like posts in the **Community Feed**.

### Administrator (`role: 'admin'`)
- All Regular User capabilities **plus** access to the dedicated **Admin Console (`/admin`)** protected by both Angular `adminGuard` and Express `authorize('admin')` middleware:
  - **Platform Overview**: Total users (Regular vs Admin), total listings, GMV, platform fee revenue, 6-month volume chart, recent transactions.
  - **User & Role Management**: Search/filter users, promote/demote roles (`user` ↔ `admin`), verify/unverify creators, suspend/activate accounts, delete users.
  - **Product Moderation**: View all listings across creators, toggle Featured status, approve/archive listings, remove listings.
  - **Orders & Refunds**: Inspect all platform orders and issue refunds.
  - **Community Moderation**: Pin/unpin or delete any community post.

---

## Project Structure

```text
SolView/
├── src/                        # Angular 20 Frontend
│   └── app/
│       ├── core/               # Auth, API services, guards, interceptor, navbar, footer, toast
│       └── pages/              # Landing, Explore, Product Detail, Login, Register, Dashboard, Admin
└── server/                     # Node.js + Express + MongoDB Backend
    ├── config/db.js            # MongoDB connection
    ├── models/                 # User, Product, Order, Review, CommunityPost
    ├── middleware/             # JWT auth, RBAC authorize(), error handler
    ├── controllers/            # Auth, Products, Orders, Community, Admin
    ├── routes/                 # /api/auth, /api/products, /api/orders, /api/community, /api/admin
    ├── app.js                  # Express application
    ├── server.js               # Server entry point
    └── seed.js                 # Database seeder with demo accounts & sample data
```

---

## Getting Started

### 1. Configure MongoDB
Make sure MongoDB is running locally on `mongodb://127.0.0.1:27017/solview`, or update `MONGODB_URI` in `server/.env` (for example with a MongoDB Atlas connection string).

### 2. Install Dependencies
```bash
npm install
npm --prefix server install
```

### 3. Seed Sample Data & Demo Accounts
```bash
npm run seed
```

This creates:
- **Admin account:** `admin@solview.io` / `Admin123!`
- **Regular user (Creator):** `kai@solview.io` / `User123!`
- **Regular user (Buyer):** `alex@solview.io` / `User123!`

### 4. Run Backend & Frontend
Terminal 1 (Express API on `http://localhost:5000`):
```bash
npm run server:dev
```

Terminal 2 (Angular app on `http://localhost:4200`):
```bash
npm start
```

Open `http://localhost:4200` in your browser.
