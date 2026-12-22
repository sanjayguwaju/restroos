# 🍽️ RESTROOS – Smart Restaurant Management System

A full-stack **Restaurant Management System** built for **Computer Project-IV (BIT256CO, Year II / Semester II)** with **Java 21 + Spring Boot**, **MySQL 8.4**, **Redis 7 (Pub/Sub)**, and **React + Vite + Tailwind CSS**, fully containerized via **Docker Compose**.

---

## 1. Tech Stack

- **Backend (Core Business Logic):** Java 21, Spring Boot 3.4.3, Spring Web, Spring Data JPA (Hibernate), Spring Security + JWT (`jjwt 0.12.6`), Bean Validation, Spring Data Redis (Pub/Sub + SSE), Lombok, Maven.
- **Database & Messaging:** MySQL `8.4` (`restroos_db`), Redis `7-alpine` (`restroos:notifications` Pub/Sub channel).
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Axios, React Router, Sonner, Lucide Icons, `qrcode.react`, `react-apexcharts`.
- **Containerization:** Docker & Docker Compose (`compose.yaml`, `backend/Dockerfile`, `frontend/Dockerfile`).

---

## 2. Project Structure

```text
restroos/
├── compose.yaml                      # Orchestrates mysql, redis, backend, frontend
├── README.md                         # Project documentation & quick start
├── RUN_GUIDE.md                      # Step-by-step run, test & troubleshooting guide
├── PROJECT_REPORT.md                 # Full university written report & data dictionary
├── PHASE9_DEFENSE_AND_VIVA_GUIDE.md  # Test cases, 10-min demo script & 25 viva Q&As
├── VIVA_MOCK_PRACTICE.md             # 15 scenario-based examiner mock questions
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/restroos/
│       ├── config/                   # SecurityConfig, WebMvcConfig, RedisPubSubConfig, DataInitializer
│       ├── controller/               # Auth, User, Menu, Table, Staff, Reservation, Order, Billing, MockEsewa, Coupon, Notification, AdminStats
│       ├── dto/                      # Request & Response DTOs
│       ├── entity/                   # 13 JPA Entities + BaseEntity
│       ├── enums/                    # Role, StaffType, TableStatus, ReservationStatus, OrderType, OrderStatus, PaymentMethod, PaymentStatus, CouponType
│       ├── exception/                # GlobalExceptionHandler + ApiError
│       ├── repository/               # Spring Data JPA Repositories
│       ├── security/                 # JwtUtil, JwtAuthenticationFilter, CustomUserDetailsService
│       └── service/                  # Business logic (@Transactional), BigDecimal billing, Redis Pub/Sub & SSE
└── frontend/
    ├── Dockerfile
    └── src/
        ├── components/               # ProtectedRoute, MockEsewaModal, NotificationBell, TailAdmin layout
        ├── contexts/                 # AuthContext, CartContext, ThemeContext
        ├── pages/restroos/           # Home, Menu/QR, TrackOrder, Login (Quick-Fill), Register, Role Dashboards, Admin/Staff/Customer pages
        └── services/                 # Shared Axios instance (api.ts) + typed API modules
```

---

## 3. Production Quick Start (Docker Compose + Nginx)

You only need **Docker Desktop** (with Docker Compose) installed and running.

```zsh
# 1. (Optional for production) Copy .env.example to .env and change secrets
cp .env.example .env

# 2. Build & start all 4 production containers (MySQL, Redis, Spring Boot, Nginx)
docker compose up -d --build

# 3. Verify all services show (healthy)
docker compose ps
```

> **Production Mode:** `frontend` builds an optimized Vite static bundle served by **Nginx** (`nginx:1.27-alpine`), which reverse-proxies `/api/*` (including SSE streams) and `/uploads/*` directly to the Spring Boot backend (`backend:8080`). `backend` runs as a non-root `restroos` user with container-aware JVM memory limits. Set `APP_SEED_DEMO_DATA=false` and `VITE_DEMO_MODE=false` in `.env` when deploying live.

### Service URLs & Ports

| Service | Container Name | Host Port | URL / Connection |
|---|---|---|---|
| **Frontend (React + Vite)** | `restroos-frontend` | `5173` | http://localhost:5173 |
| **Backend (Spring Boot)** | `restroos-backend` | `8080` | http://localhost:8080/api/health |
| **MySQL 8.4** | `restroos-mysql` | `3306` | `127.0.0.1:3306` (`restroos_db`, `root` / `rootpassword`) |
| **Redis 7 (Pub/Sub)** | `restroos-redis` | `6380` | `127.0.0.1:6380` (internal `redis:6379`) |

---

## 4. Seeded Demo Accounts (Quick-Fill on `/signin`)

On first startup, [DataInitializer.java](./backend/src/main/java/com/restroos/config/DataInitializer.java) automatically seeds 5 users, 4 menu categories, 6 dishes, 5 dining tables (`T1`–`T5`), and the `WELCOME10` coupon. On `http://localhost:5173/signin`, click any **Use** button to auto-fill credentials:

| Role | Staff Type | Email | Password | Dashboard Route |
|---|---|---|---|---|
| **ADMIN** | — | `admin@restroos.com` | `Admin@123` | `/admin` |
| **STAFF** | `CHEF` | `chef@restroos.com` | `Password123` | `/staff` → `/staff/kitchen` |
| **STAFF** | `WAITER` | `waiter@restroos.com` | `Password123` | `/staff` → `/staff/orders`, `/staff/create-order` |
| **STAFF** | `CASHIER` | `cashier@restroos.com` | `Password123` | `/staff` → `/staff/billing` |
| **CUSTOMER** | — | `sita@example.com` | `Password123` | `/customer` |

- **Promo Coupon:** `WELCOME10` (10% discount on orders ≥ Rs. 200)
- **QR Table Ordering Link:** `http://localhost:5173/menu?table=1`

---

## 5. Key Features Implemented

- **JWT & Role-Based Security:** Stateless JWT auth, BCrypt password hashing, CORS (`http://localhost:5173`), role guards (`ADMIN`, `STAFF`, `CUSTOMER`), `staffType` action enforcement (`CHEF`, `WAITER`, `CASHIER`), and customer ownership checks.
- **Digital QR Table Menu:** Printable QR codes per table (`/admin/qr-codes`); guests scan `/menu?table=<id>` to browse and order without logging in and track live progress at `/track/:orderNumber`.
- **Double-Booking Prevention:** Checks `PENDING` / `CONFIRMED` reservations for the same table, date, and time slot (`409 Conflict`).
- **Backend-Calculated Orders & Billing (`@Transactional`):** React sends only `menuItemId` and `quantity`; Java calculates prices, 13% VAT, service charge, coupon discounts, and grand totals using `BigDecimal`, and frees the dining table when paid.
- **Mock eSewa Auto-Accept Gateway:** Initiates signed mock transactions (`/api/public/mock-esewa/initiate`) and auto-accepts payment (`/api/public/mock-esewa/verify`) with a 3-second countdown modal.
- **Real-Time Redis Pub/Sub Notifications:** Events publish to Redis channel `restroos:notifications` and push live to connected browsers via SSE (`/api/notifications/stream`) in `NotificationBell`.
- **Admin Live Analytics:** Real-time sales, order counts, active tables, 7-day sales bar chart, and top-selling dishes queried from MySQL.

---

## 6. Useful Docker & Database Commands

```zsh
# View backend logs (including Redis Pub/Sub events)
docker logs -f restroos-backend

# Export MySQL database dump (.sql) for submission
docker exec restroos-mysql mysqldump -uroot -prootpassword restroos_db > restroos_backup.sql

# Stop all containers (keeps MySQL & upload volumes)
docker compose down

# Stop and wipe all volumes for a fresh reset
docker compose down -v
```
