# 🎓 Restroos — Phase 9: Testing, Demo Script & Viva Preparation

---

## 1. Test Case Summary (All MVP + Coupon Modules)

| ID | Module | Test Scenario | Expected Result |
|---|---|---|---|
| TC-01 | Auth | `GET /api/users/me` without JWT | `401 Unauthorized` |
| TC-02 | Auth | Customer registers via `/api/auth/register` | `201 Created` (`ROLE_CUSTOMER` + JWT) |
| TC-03 | Security | Customer calls `GET /api/admin/staff` | `403 Forbidden` |
| TC-04 | Security | Chef calls `POST /api/staff/bills/generate` | `403 Forbidden` (`staffType` check) |
| TC-05 | Security | Customer B reads Customer A's order | `403 Forbidden` (ownership check) |
| TC-06 | Menu | Public `GET /api/menu/items?vegetarian=true` | `200 OK` (veg items only) |
| TC-07 | Reservations | Book Table `T1` for future date + slot | `201 Created` (`PENDING`) |
| TC-08 | Reservations | Book same Table `T1` + date + slot again | `409 Conflict` (double booking prevented) |
| TC-09 | Orders | Customer orders 2x Veg Momo (Rs. 180) | `201 Created`, Java sets `totalAmount = 360.00` |
| TC-10 | Orders | Jump order from `PLACED` → `PAID` | `400 Bad Request` (invalid transition) |
| TC-11 | QR Menu | Guest submits `/menu?table=2` order without login | `201 Created` + trackable order number |
| TC-12 | Billing | Cashier generates bill (`WELCOME10`) & pays | `200 OK`, 13% VAT + discount applied, Table freed (`AVAILABLE`) |
| TC-13 | Admin Stats | `GET /api/admin/stats` | Real `todaySales`, `topSellingItems`, `dailySales` from MySQL |

---

## 2. 10-Minute Live Demo Script

1. **0:00 – 1:30 | Public & QR Menu (`http://localhost:5173`):**
   - Show the Home page and `/menu` (search, Veg Only filter, price sort).
   - Open `http://localhost:5173/menu?table=2` (QR mode), add 2 dishes, enter guest name, and click **Place Table Order** → show live order tracker (`/track/ORD-...`).
2. **1:30 – 3:00 | Customer Flow (`sita@example.com`):**
   - Sign in → open **Book a Table** (`/customer/reservations`), book a slot, then attempt the **same table + slot** again to demonstrate **double-booking prevention**.
3. **3:00 – 4:30 | Chef Kitchen Queue (`chef@restroos.com`):**
   - Open `/staff/kitchen`, show notification bell & incoming QR order, click **Start Preparing** → **Mark Ready**.
4. **4:30 – 5:30 | Waiter Flow (`waiter@restroos.com`):**
   - Open `/staff/orders` → mark the `READY` order as **Served**.
5. **5:30 – 7:30 | Cashier Billing & Invoice (`cashier@restroos.com`):**
   - Open `/staff/billing`, enter coupon `WELCOME10`, click **Generate Bill** (show Java-calculated 13% VAT + 10% service charge − 10% discount).
   - Select `CARD`, click **Pay**, click **Invoice** to show print layout, and confirm Table `T2` is `AVAILABLE` again.
6. **7:30 – 10:00 | Admin Dashboard & QR Codes (`admin@restroos.com`):**
   - Open `/admin` → show real updated **Today's Sales**, **7-Day Sales Chart**, and **Top Selling Dishes**.
   - Briefly show `/admin/qr-codes` (printable table QR codes) and `/admin/coupons`.

---

## 3. 25 Likely Outside-Examiner Viva Questions & Simple Answers

1. **Why did you use Java + Spring Boot instead of Node.js/Express?**
   Spring Boot provides strong typing, built-in dependency injection, JPA/Hibernate ORM, Bean Validation, and enterprise-grade Spring Security in a clean layered architecture.
2. **Explain your backend layers (`Controller → Service → Repository → Entity`).**
   `Controller` handles HTTP requests/responses; `Service` contains business logic and `@Transactional` rules; `Repository` talks to MySQL via Spring Data JPA; `Entity` maps Java classes to database tables.
3. **Why do you use DTOs instead of returning JPA Entities directly?**
   To hide sensitive fields (like `User.password`), validate inputs cleanly (`@Valid`), and prevent circular JSON serialization issues.
4. **How does JWT authentication work in Restroos?**
   On login, Spring Security verifies credentials via `BCrypt`, and `JwtUtil` signs a token with `HS256`. React stores it and sends `Authorization: Bearer <token>`, which `JwtAuthenticationFilter` validates on every request.
5. **Why is session management set to `STATELESS`?**
   REST APIs with JWT don't keep server-side HTTP sessions; every request carries its own signed token, making the backend scalable and cleanly decoupled from React.
6. **How are passwords stored safely?**
   Hashed and salted using `BCryptPasswordEncoder` — plain-text passwords are never saved in MySQL or returned in JSON.
7. **What is CORS and why did you configure it?**
   Cross-Origin Resource Sharing lets the React app (`http://localhost:5173`) call the Spring Boot API (`http://localhost:8080`) in the browser.
8. **Why does the Java backend calculate all prices and bill totals instead of React?**
   Client-side JavaScript can be modified in DevTools. Sending only `menuItemId` and `quantity` ensures prices, VAT (13%), service charge, and coupon discounts are tamper-proof.
9. **Why use `BigDecimal` instead of `double` for money?**
   `double` uses binary floating-point which causes rounding inaccuracies (e.g., `0.1 + 0.2`); `BigDecimal` gives exact decimal precision for currency.
10. **What does `@Transactional` do when placing an order or paying a bill?**
    It wraps multiple database operations (saving `Order`, `OrderItem`s, updating `DiningTable`, or saving `Bill` + `Payment`) into one atomic unit: if any step fails, all changes roll back.
11. **How did you prevent double booking of tables?**
    Before saving a reservation, `ReservationRepository` checks `existsByTableIdAndReservationDateAndTimeSlotAndStatusIn` for `PENDING` or `CONFIRMED` bookings and throws `409 Conflict` if found.
12. **How do you enforce valid order statuses?**
    `OrderService` uses a state-machine map (`ALLOWED_TRANSITIONS`) so an order cannot jump illegally (e.g., `PLACED → PAID` throws `400 Bad Request`).
13. **How do you separate `ADMIN`, `STAFF`, and `CUSTOMER` permissions?**
    `SecurityConfig` protects URL prefixes (`/api/admin/**`, `/api/staff/**`, `/api/customer/**`), and controllers also check `staffType` (`CHEF`, `WAITER`, `CASHIER`).
14. **How do you stop one customer from viewing another customer's order?**
    Service-layer ownership check compares `order.getCustomer().getId()` with the authenticated user's ID and throws `AccessDeniedException` (`403`) on mismatch.
15. **How does the Digital QR Menu work without login?**
    Each table's QR links to `/menu?table=<id>`. Guests submit to `/api/public/orders/qr`, where Java validates the `tableId`, calculates prices from MySQL, marks the table `OCCUPIED`, and sends the order to the kitchen queue.
16. **What is `BaseEntity` with `@MappedSuperclass`?**
    A parent class providing `id`, `createdAt`, and `updatedAt` to all entities without creating a separate table for `BaseEntity`.
17. **Why did you name the orders table `orders` with `@Table(name = "orders")`?**
    `ORDER` is a reserved SQL keyword (`ORDER BY`), so naming the table `orders` prevents MySQL syntax errors.
18. **What is the difference between `@OneToOne`, `@OneToMany`, and `@ManyToOne` in your schema?**
    `User ↔ StaffProfile` and `Order ↔ Bill` are `1:1`; `Order → OrderItem` is `1:N`; `MenuItem → MenuCategory` and `Reservation → DiningTable` are `N:1`.
19. **How does `@RestControllerAdvice` help?**
    It catches exceptions globally across all controllers and returns a consistent JSON `ApiError` structure (`timestamp`, `status`, `message`, `fieldErrors`).
20. **How are uploaded menu photos stored and served?**
    `FileStorageService` validates the image extension and saves files into `/app/uploads` (mounted as a Docker volume), and `WebMvcConfig` serves them at `/uploads/**`.
21. **How does React store auth and cart state?**
    Using React Context API (`AuthContext` for JWT/user persisted in `localStorage`, `CartContext` for cart items).
22. **Why did you use an Axios interceptor?**
    To automatically attach the JWT `Bearer` header to every outgoing request and redirect to `/signin` on `401 Unauthorized`.
23. **Why is React approved with a Java course project?**
    React is only the presentation layer; all business rules, security, billing math, reservations, and persistence live in Java 21 + Spring Boot.
24. **Why did you containerize the app with Docker & `compose.yaml`?**
    Docker ensures identical Java 21, MySQL 8.4, and Node 22 environments on any machine (including the college defense computer) with one command (`docker compose up -d`).
25. **What future enhancements would you add next?**
    Online payment gateway integration (eSewa/Khalti), email/SMS alerts, inventory auto-deduction, and multi-branch support.

---

## 4. Defense Day Checklist

- [ ] Run `docker compose up -d --build` and verify all 3 containers (`mysql`, `backend`, `frontend`) are healthy.
- [ ] Export `.sql` database dump: `docker exec restroos-mysql mysqldump -uroot -prootpassword restroos_db > restroos_backup.sql`.
- [ ] Keep demo credentials handy (`README.md`).
- [ ] Record a 5–10 minute backup demo video in case of network/projector issues.
- [ ] Zip clean source code (exclude `frontend/node_modules` and `backend/target`).
