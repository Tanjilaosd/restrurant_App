# 🍽️ Restaurant App

A full-stack restaurant management application built with **Next.js (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma**, and **Tailwind CSS**. Customers can browse the menu, place orders, and book tables, while admins manage menu items, orders, and bookings from a protected dashboard.

> ✅ **Status:** All features implemented. Customer flow: menu → cart → order → booking. Admin panel: menu, orders, bookings.

---

## ✨ Features

### Customer
- **Browse menu** — dishes grouped by category with name, price, image, and description
- **Cart & orders** — add/remove items, place orders, and track order status (`Pending`, `Preparing`, `Delivered`)
- **Table booking** — reserve a table with date, time, and number of guests

### Admin
- **Menu management** — create, edit, and delete menu items
- **Order management** — update order statuses
- **Booking management** — confirm or cancel table reservations

### Authentication
- Email + password register/login powered by **Auth.js (NextAuth v5)**
- Role-based access: `CUSTOMER` and `ADMIN`
- Admin routes are protected and accessible only to admin users

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL 16 |
| ORM | Prisma 7 (`@prisma/adapter-pg`) |
| Authentication | Auth.js v5 (NextAuth) + `bcryptjs` |
| Styling | Tailwind CSS 4 |
| Validation | Zod |
| Package manager | pnpm |

---

## 📁 Project Structure

```text
restrurent_side/
├── prisma/
│   ├── migrations/            # Prisma migrations
│   └── schema.prisma          # Database models
├── prisma7.config.ts          # Prisma configuration
├── src/
│   ├── app/                   # Next.js App Router pages & API routes
│   ├── generated/prisma/      # Generated Prisma Client (git-ignored)
│   └── lib/
│       └── prisma.ts          # Singleton Prisma client
├── public/                    # Static assets
├── .env                       # Local environment variables (git-ignored)
└── pnpm-workspace.yaml        # pnpm build-script approvals
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 11+
- PostgreSQL 16+

### 1. Clone the repository

```bash
git clone https://github.com/Tanjilaosd/restrurant_App.git
cd restrurant_App
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/restaurant_db"
```

Create the database user and database (PostgreSQL):

```bash
sudo -u postgres psql -c "CREATE USER restaurant_user WITH PASSWORD 'your_password';"
sudo -u postgres psql -c "CREATE DATABASE restaurant_db OWNER restaurant_user;"
```

### 4. Set up the database

```bash
pnpm prisma generate
pnpm prisma migrate dev --name init
```

> If `migrate dev` fails with a shadow-database permission error, either grant `CREATEDB` to the user (`ALTER USER restaurant_user CREATEDB;`) or use `pnpm prisma db push`.

### 5. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm start` | Run the production build |
| `pnpm lint` | Run ESLint |
| `pnpm prisma generate` | Regenerate Prisma Client |
| `pnpm prisma migrate dev` | Create and apply a migration |

---

## 🗺️ Roadmap

- [x] **Step 1** — Project setup, PostgreSQL connection, Prisma client & initial migration
- [x] **Step 2** — Full Prisma schema (`Category`, `MenuItem`, `Order`, `OrderItem`, `Booking`)
- [x] **Step 3** — Seed script (admin user + sample menu)
- [x] **Step 4** — Auth.js setup & admin route protection
- [x] **Step 5** — Register & login pages
- [x] **Step 6** — Menu browsing (home page)
- [x] **Step 7** — Cart (localStorage)
- [x] **Step 8** — Place & view orders
- [x] **Step 9** — Table booking
- [x] **Step 10–12** — Admin dashboard: menu, orders, bookings
- [x] **Step 13** — End-to-end testing & polish

---

## 🔐 Security Notes

- `.env` and all `.env*` files are git-ignored — never commit database credentials.
- Passwords are hashed with `bcryptjs`; plain-text passwords are never stored.
- Order totals are recalculated server-side from database prices.
- Admin-only APIs verify both authentication and the `ADMIN` role.

---

## 📄 License

This project is created for learning purposes.
