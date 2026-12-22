# 🍽️ RESTROOS – SMART RESTAURANT MANAGEMENT SYSTEM
### University Project Report (BIT256CO — Computer Project-IV, Year II / Semester II)

---

## Abstract

**Restroos** is a full-stack Smart Restaurant Management System designed to digitize and streamline daily restaurant operations—including menu management, table reservations, multi-channel ordering (dine-in, takeaway, pickup, delivery, and login-free QR table ordering), live kitchen workflow, automated billing, promotional coupons, and real-time sales analytics. Built with **Java 21** and **Spring Boot 3** as the core backend REST API, **MySQL 8.4** with **Spring Data JPA (Hibernate)** for persistence, and **React + Vite + Tailwind CSS** as the department-approved frontend, the entire platform is containerized using **Docker** and **Docker Compose**.

Security is enforced through **Spring Security** with stateless **JWT** authentication, **BCrypt** password hashing, role-based access control (`ADMIN`, `STAFF`, `CUSTOMER`), staff-type permission checks (`CHEF`, `WAITER`, `CASHIER`), and service-layer ownership validation. All monetary calculations—item subtotals, 13% VAT, service charges, coupon discounts, and grand totals—are computed strictly in the Java backend using `BigDecimal` inside `@Transactional` blocks to ensure financial accuracy and prevent client-side tampering.

---

## 1. Introduction

### 1.1 Background
Many small and mid-sized restaurants still rely on paper order slips, manual reservation notebooks, and disconnected billing calculators. This leads to miscommunication between waiters and the kitchen, double-booked tables, slow checkout, and inaccurate daily sales tracking.

### 1.2 Problem Statement
Manual restaurant workflows suffer from:
1. **Double-booked tables** due to uncoordinated phone and walk-in reservations.
2. **Order errors and delays** when handwritten kitchen tickets are lost or misread.
3. **Billing discrepancies** from manual tax, service charge, and discount calculations.
4. **Lack of live visibility** into kitchen status, table availability, and daily revenue.

### 1.3 Objectives
- Develop a Java-centric full-stack restaurant management application following layered architecture (`Controller → Service → Repository → Entity`).
- Prevent reservation double-booking through backend date, slot, and capacity validation.
- Enable seamless ordering via web checkout, waiter dine-in tickets, and **Digital QR Table Menus**.
- Enforce strict order status transitions (`PLACED → CONFIRMED → PREPARING → READY → SERVED/DELIVERED → PAID`).
- Calculate all prices, taxes (13% VAT), service charges, and coupon discounts in Java using `BigDecimal`.
- Provide real-time analytics (daily sales, top-selling dishes, active tables) backed by MySQL.

### 1.4 Scope
- **MVP Implemented:** Authentication & Profiles, Menu & Category Management (with photo upload), Dining Tables & Printable QR Codes, Table Reservations (double-booking prevention), Cart & Orders (Dine-In, Takeaway, Pickup, Delivery, QR), Staff Workflows (Chef Kitchen Queue, Waiter Table Orders, Cashier Billing & Printable Invoice), Admin Dashboard Analytics, and In-App Notifications.
- **Optional Module Implemented:** Offers & Coupons (`PERCENTAGE` and `FIXED` promo codes validated in Java).
- **Out of Scope (Future Enhancements):** Multi-branch/franchise management, third-party payment gateway integration (eSewa/Khalti), native mobile apps, and external email/SMS gateways.

---

## 2. Literature Review

Traditional desktop POS systems require expensive proprietary hardware and local-only installations, making remote monitoring difficult. Modern web-based SaaS platforms (such as Toast or Square) offer rich workflows but often charge high recurring fees and lack customization for local tax rules (such as 13% VAT) and university-level transparency. Restroos combines a clean, open-source **Java Spring Boot** backend with a responsive **React** interface and **Docker** portability so the restaurant owns its data and business logic completely.

---

## 3. System Requirements

### 3.1 Software & Hardware Requirements
- **Runtime / Containers:** Docker Desktop & Docker Compose v5+ (running `eclipse-temurin:21-jre`, `mysql:8.4`, `node:22-alpine`).
- **Backend Stack:** Java 21, Spring Boot 3.4.3, Spring Web, Spring Data JPA, Spring Security, JJWT 0.12.6, Bean Validation, Lombok, Maven.
- **Frontend Stack:** React 19, Vite 8, Tailwind CSS v4, Axios, React Router, Sonner, Lucide Icons, `qrcode.react`, `react-apexcharts`.
- **Minimum Hardware:** 4 GB RAM (8 GB recommended for Docker), 10 GB free disk space, modern web browser.

### 3.2 Functional Requirements
1. **Authentication:** Customer self-registration, JWT login, forgot/reset password (demo token mode), profile update, and Admin-only staff account creation.
2. **Menu & QR Codes:** Public menu filtering/sorting; Admin category/dish CRUD, availability toggle, photo upload, and printable per-table QR codes (`/menu?table=<id>`).
3. **Reservations:** Book table by date/slot/guest count with double-booking prevention; customer cancel/reschedule; staff confirm/reject/complete.
4. **Orders:** Multi-type ordering, backend pricing, `@Transactional` save, ownership checks, strict status transitions.
5. **Billing:** Generate bill (13% VAT, service charge, coupon discount), record payment (`CASH`/`CARD`/`ONLINE`), free table on payment, print invoice.
6. **Reporting & Notifications:** Admin live KPIs & 7-day sales chart; bell notifications for Chef, Waiter, and Customer.

### 3.3 Non-Functional Requirements
- **Security:** Passwords hashed with BCrypt; JWT expires after 24 hours; CORS restricted to `http://localhost:5173`.
- **Reliability:** Atomic transactions (`@Transactional`) prevent partial order or payment writes.
- **Usability & Responsiveness:** Tablet-friendly staff dashboards and mobile-friendly QR menu.
- **Portability:** Single-command deployment via `docker compose up -d --build`.

---

## 4. System Architecture

```mermaid
flowchart LR
    Client["React + Vite Frontend (Port 5173)"] -->|Axios + JWT Bearer| API["Spring Boot REST API (Port 8080)"]
    subgraph Backend ["Java 21 Backend Layers"]
        Security["JwtAuthenticationFilter + SecurityConfig"] --> Controller["Controllers (/api/**)"]
        Controller --> Service["Services (@Transactional + Rules)"]
        Service --> Repo["Spring Data JPA Repositories"]
    end
    Repo -->|JDBC / Hibernate| DB[("MySQL 8.4 - restroos_db (Port 3306)")]
```

---

## 5. Diagrams Guide (ER, Use Case, Class, Sequence, Activity)

*(You can export or redraw these in **draw.io** directly from the Mermaid definitions below.)*

### 5.1 Entity-Relationship (ER) Overview

```mermaid
erDiagram
    USERS ||--o| STAFF_PROFILES : "has staff details"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"
    USERS ||--o{ RESERVATIONS : "books"
    DINING_TABLES ||--o{ RESERVATIONS : "reserved in"
    USERS ||--o{ ORDERS : "places"
    DINING_TABLES ||--o{ ORDERS : "serves"
    MENU_CATEGORIES ||--o{ MENU_ITEMS : "contains"
    ORDERS ||--|{ ORDER_ITEMS : "includes"
    MENU_ITEMS ||--o{ ORDER_ITEMS : "ordered as"
    ORDERS ||--o| BILLS : "billed by"
    BILLS ||--o{ PAYMENTS : "paid via"
    USERS ||--o{ NOTIFICATIONS : "receives"
```

### 5.2 Use Case Summary (Actors & Responsibilities)
- **Guest (Unauthenticated):** Browse public menu, scan table QR (`/menu?table=<id>`), place QR dine-in order, track order by order number, validate coupon preview.
- **Customer:** Register, sign in, manage profile, book/cancel/reschedule table reservations, place web orders, track own orders.
- **Chef (`STAFF`):** View kitchen queue, advance orders (`PLACED/CONFIRMED → PREPARING → READY`), view kitchen notifications.
- **Waiter (`STAFF`):** Create walk-in dine-in orders, confirm/reject reservations, mark `READY` orders as `SERVED`/`DELIVERED`.
- **Cashier (`STAFF`):** Generate bills (with VAT, service charge, coupon), collect payments (`CASH`/`CARD`/`ONLINE`), print invoices.
- **Admin:** Manage menu, categories, tables, QR codes, staff accounts, coupons, and view real-time sales analytics.

### 5.3 Order & Billing Sequence Diagram

```mermaid
sequenceDiagram
    actor Guest
    participant React
    participant OrderController
    participant OrderService
    participant MySQL
    Guest->>React: Submit QR / Cart Order (itemIds + qty)
    React->>OrderController: POST /api/public/orders/qr or /api/customer/orders
    OrderController->>OrderService: createOrder(@Transactional)
    OrderService->>MySQL: Fetch MenuItem prices & lock Table OCCUPIED
    OrderService->>MySQL: Save Order + OrderItems + Chef Notification
    OrderService-->>React: OrderResponse (server-calculated total)
```

---

## 6. Database Design — Data Dictionary (`restroos_db`)

All 13 tables inherit `id` (`BIGINT AUTO_INCREMENT PK`), `created_at` (`DATETIME(6)`), and `updated_at` (`DATETIME(6)`) from `BaseEntity`.

| Table | Key Columns & Types | Constraints / Relationships |
|---|---|---|
| `users` | `full_name` VARCHAR(100), `email` VARCHAR(150), `password` VARCHAR(255), `phone` VARCHAR(20), `role` ENUM(`ADMIN`,`CUSTOMER`,`STAFF`), `active` BIT(1) | `email` UNIQUE; stores BCrypt password hash. |
| `staff_profiles` | `user_id` BIGINT, `staff_type` ENUM(`WAITER`,`CHEF`,`CASHIER`), `employee_code` VARCHAR(30), `hire_date` DATE, `salary` DECIMAL(10,2) | `1:1` with `users.id` (`user_id` UNIQUE); `employee_code` UNIQUE. |
| `password_reset_tokens` | `token` VARCHAR(100), `user_id` BIGINT, `expiry_date` DATETIME(6), `used` BIT(1) | `N:1` with `users.id`; `token` UNIQUE. |
| `menu_categories` | `name` VARCHAR(80), `description` VARCHAR(255), `display_order` INT, `active` BIT(1) | `name` UNIQUE. |
| `menu_items` | `category_id` BIGINT, `name` VARCHAR(120), `description` VARCHAR(500), `price` DECIMAL(10,2), `image_url` VARCHAR(255), `vegetarian` BIT(1), `prep_time_minutes` INT, `available` BIT(1) | `N:1` with `menu_categories.id`. |
| `dining_tables` | `table_number` VARCHAR(20), `capacity` INT, `status` ENUM(`AVAILABLE`,`OCCUPIED`,`RESERVED`), `location` VARCHAR(80) | `table_number` UNIQUE. |
| `reservations` | `customer_id` BIGINT, `table_id` BIGINT, `reservation_date` DATE, `time_slot` VARCHAR(30), `guest_count` INT, `special_request` VARCHAR(300), `status` ENUM(`PENDING`,`CONFIRMED`,`REJECTED`,`CANCELLED`,`COMPLETED`) | `N:1` with `users.id` and `dining_tables.id`. |
| `orders` | `order_number` VARCHAR(30), `customer_id` BIGINT (NULL), `created_by_id` BIGINT (NULL), `table_id` BIGINT (NULL), `order_type` ENUM(`DINE_IN`,`TAKEAWAY`,`PICKUP`,`DELIVERY`), `status` ENUM(`PLACED`,`CONFIRMED`,`PREPARING`,`READY`,`SERVED`,`DELIVERED`,`PAID`,`CANCELLED`), `delivery_address` VARCHAR(300), `notes` VARCHAR(300), `guest_name` VARCHAR(100), `guest_phone` VARCHAR(20), `total_amount` DECIMAL(10,2) | `order_number` UNIQUE; `customer_id`/`created_by_id` nullable to support guest QR orders. |
| `order_items` | `order_id` BIGINT, `menu_item_id` BIGINT, `quantity` INT, `unit_price` DECIMAL(10,2), `subtotal` DECIMAL(10,2) | `N:1` with `orders.id` and `menu_items.id`. |
| `bills` | `bill_number` VARCHAR(30), `order_id` BIGINT, `subtotal` DECIMAL(10,2), `tax_amount` DECIMAL(10,2), `service_charge` DECIMAL(10,2), `discount_amount` DECIMAL(10,2), `grand_total` DECIMAL(10,2), `paid` BIT(1) | `1:1` with `orders.id` (`order_id` UNIQUE); `bill_number` UNIQUE. |
| `payments` | `bill_id` BIGINT, `amount` DECIMAL(10,2), `payment_method` ENUM(`CASH`,`CARD`,`ONLINE`), `status` ENUM(`PENDING`,`COMPLETED`,`FAILED`), `transaction_ref` VARCHAR(100), `paid_at` DATETIME(6) | `N:1` with `bills.id`. |
| `notifications` | `recipient_user_id` BIGINT (NULL), `recipient_role` ENUM, `recipient_staff_type` ENUM, `title` VARCHAR(120), `message` VARCHAR(300), `is_read` BIT(1) | Targets either a specific user or a staff role/type. |
| `coupons` | `code` VARCHAR(30), `description` VARCHAR(200), `discount_type` ENUM(`FIXED`,`PERCENTAGE`), `discount_value` DECIMAL(10,2), `min_order_amount` DECIMAL(10,2), `expiry_date` DATE, `active` BIT(1) | `code` UNIQUE. |

---

## 7. Testing Documentation

All API security checks and end-to-end workflows were verified against the live Dockerized Spring Boot + MySQL containers (see [PHASE9_DEFENSE_AND_VIVA_GUIDE.md](./PHASE9_DEFENSE_AND_VIVA_GUIDE.md) for the full test matrix TC-01 through TC-13). Key verified outcomes include:
- Unauthenticated requests to protected endpoints return `401 Unauthorized`.
- Role & `staffType` violations (e.g., Customer calling Admin routes, Chef generating bills) return `403 Forbidden`.
- Duplicate reservation slots return `409 Conflict`.
- Invalid order status transitions return `400 Bad Request`.
- Full order-to-payment cycle updates `todaySales` and resets `dining_tables.status` to `AVAILABLE`.

---

## 8. Conclusion & Future Enhancements

### Conclusion
**Restroos** successfully fulfills the objectives of **BIT256CO (Computer Project-IV)** by demonstrating a secure, modular, and production-style **Java 21 + Spring Boot** application backed by **MySQL** and paired with a modern **React** interface inside **Docker**. Core restaurant pain points—double booking, order tracking, kitchen coordination, accurate billing, and live reporting—are all solved reliably.

### Future Enhancements
1. Live payment gateway integration (eSewa / Khalti / Stripe).
2. Inventory & ingredient auto-deduction with automated low-stock email alerts.
3. Customer loyalty points, reviews, and AI-assisted dish recommendations.
4. Multi-branch support for restaurant chains.

---

## 9. References
1. Spring Boot Documentation — https://spring.io/projects/spring-boot
2. Spring Security & JWT Reference — https://spring.io/projects/spring-security
3. MySQL 8.4 Reference Manual — https://dev.mysql.com/doc/
4. React & Vite Documentation — https://react.dev / https://vite.dev
5. Docker Compose Documentation — https://docs.docker.com/compose/
