# E-commerce Full-Stack Web Application

This repository contains a full-stack e-commerce project leveraging a **Golang** backend (using the Gin framework) and a **Next.js** frontend (App Router + Tailwind CSS).

## System Architecture Overview

The system is organized into two main parts:
1. `backend/`: A Golang REST API providing authentication, product catalog, cart management, and order checkout.
2. `frontend/`: A Next.js web application built with React and Tailwind CSS, utilizing `shadcn-ui` components.

---

## Backend (`/backend`) File Highlights

### `/backend/main.go`
This is the **entry point** of the Go application.
- It loads environment variables.
- Connects to the PostgreSQL Database and runs **Gorm Auto-Migrations** to build the schema automatically based on models.
- Mounts standard routing using `gin.Default()`.
- Wires the HTTP request endpoints (`/auth`, `/products`, `/cart`, `/orders`) to their respective handlers.
- Starts the Golang HTTP server on port `8080`.

### `/backend/internal/models/models.go`
Contains all **Database Schema mappings**.
- `User`: Manages user credentials (with safely ignored `PasswordHash` for JSON outputs).
- `Product`: Stores catalogs, prices, and stock limits.
- `Cart` & `CartItem`: Handles transient shopping carts dynamically bound to the user.
- `Order` & `OrderItem`: Represent frozen completed checkouts for receipt tracking.

### `/backend/internal/database/db.go`
The **Database Driver Setup**.
- Connects to PostgreSQL using `gorm.Open` and formatting variables read from `.env`.

### `/backend/internal/utils/jwt.go`
The **Identity & Security Utility**.
- Uses `golang-jwt/jwt/v5` to sign and validate tokens (Validating session lifespans of 24h).

### `/backend/internal/middleware/auth.go`
The **Protection Layer**.
- Gin Middleware that sits before protected routes (like cart endpoints).
- Intercepts `Authorization: Bearer <token>` requests, validating via `jwt.go` and setting the `userID` internally.

### `/backend/internal/handlers/`
The business logic controllers.
- `auth.go`: `Register()` and `Login()` handlers managing bcrypt password hashing and token issuing.
- `product.go`: List catalog (`GetProducts`) with dynamic ILIKE searching.
- `cart.go`: Cart aggregation logic, updating stock requirements inside the DB model.
- `order.go`: Checkouts implementing `database.DB.Begin()` -> atomic GORM **Transactions** where money and stock logic roll back safely upon concurrent failures.

---

## Frontend (`/frontend`) File Highlights

### `/frontend/app/layout.tsx` & `/frontend/components/Navbar.tsx`
The **Global Wrapper**.
- `layout.tsx` initializes fonts and generic wrapper styles mapping standard CSS layers.
- `Navbar.tsx` sits fixed at the top serving the "Shopping Cart" count and Links, applying Glassmorphism constraints using Tailwind (`backdrop-blur`).

### `/frontend/app/page.tsx`
The **Home/Hero Showcase**.
- Applies gradient meshes and Call-to-Actions for branding. Fast-rendering Next Server Component architecture. 

### `/frontend/app/login/page.tsx` & `register/page.tsx`
The **Onboarding Flows**.
- Synchronizes with the Go API `/auth/` routes using basic browser HTML forms.
- Saves the JWT automatically into `localStorage`.

### `/frontend/app/products/`
The **Catalog and Details Modules**.
- `page.tsx`: Maps iterating Product Grids fetching from port 8080 dynamically. Renders "Out of Stock" visual blocks using standard Shadcn Card composites.
- `[id]/page.tsx`: A dynamic Next.js param route targeting isolated views per product. 

### `/frontend/app/cart/page.tsx`
The **Transient Cart Display**.
- Calculates cumulative cart totals asynchronously and displays item grids.

### `/frontend/app/checkout/page.tsx`
The **Payment Form**.
- Form UI blocking actions manually until the simulated "Mock Payment" triggers the backend `POST /api/v1/orders/checkout` payload.
