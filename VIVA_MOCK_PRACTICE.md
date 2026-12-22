# 🎤 Restroos — Interactive Viva Mock Practice (Examiner Simulation)

Practice answering these **15 scenario-based outside-examiner questions** out loud before your final defense. Try answering each question in 2–3 sentences before checking the model answer!

---

### Question 1: Architecture
**Examiner:** *"If I inspect your React code in DevTools and change a dish's price from Rs. 380 to Rs. 1, will I get the dish for Rs. 1?"*
- **Model Answer:** No. React only sends `menuItemId` and `quantity` to the backend. `OrderService` fetches the real price from MySQL via `MenuItemRepository` and calculates every line subtotal, 13% VAT, service charge, and grand total in Java using `BigDecimal`.

### Question 2: Transactions
**Examiner:** *"Suppose saving an `Order` succeeds, but saving the 3rd `OrderItem` fails. Will we end up with an empty broken order in MySQL?"*
- **Model Answer:** No, because `OrderService.createOrderInternal` and `BillingService.payBill` are annotated with `@Transactional`. If any step throws a runtime exception, Spring rolls back the entire database transaction automatically.

### Question 3: Double-Booking Prevention
**Examiner:** *"Two customers click 'Reserve Table T1 for Friday 19:00-20:00' at the same time. How does your Java code stop double booking?"*
- **Model Answer:** `ReservationService` calls `reservationRepository.existsByTableIdAndReservationDateAndTimeSlotAndStatusIn(...)` checking for `PENDING` or `CONFIRMED` bookings on that exact table, date, and slot, and throws a `ConflictException` (`409 Conflict`).

### Question 4: Role vs StaffType
**Examiner:** *"Chef and Cashier both have `role = STAFF`. How do you stop a Chef from generating bills or creating Waiter orders?"*
- **Model Answer:** `SecurityConfig` checks `hasAnyRole("STAFF", "ADMIN")` at the URL level, and inside `StaffOrderController` and `StaffBillingController`, `CustomUserDetails` exposes the user's `staffType` (`CHEF`, `WAITER`, `CASHIER`). Calling an endpoint outside your `staffType` throws `AccessDeniedException` (`403 Forbidden`).

### Question 5: Ownership Check
**Examiner:** *"If Customer B guesses Customer A's order ID `/api/customer/orders/1`, can they view Customer A's order?"*
- **Model Answer:** No. `OrderService.verifyOwnership` checks `order.getCustomer().getId().equals(user.getId())` (unless the caller is `ADMIN`) and throws `AccessDeniedException` (`403 Forbidden`).

### Question 6: State Machine
**Examiner:** *"Can someone skip cooking and jump an order straight from `PLACED` to `PAID`?"*
- **Model Answer:** No. `OrderService` maintains an `ALLOWED_TRANSITIONS` map (`PLACED → CONFIRMED/PREPARING/CANCELLED`, `PREPARING → READY`, `READY → SERVED/DELIVERED`, etc.). Any invalid jump throws `BadRequestException` (`400 Bad Request`).

### Question 7: QR Ordering Without Login
**Examiner:** *"How can a guest at Table 2 place a QR order without logging in, and how is it still secure?"*
- **Model Answer:** `/api/public/orders/qr` is permitted in `SecurityConfig` for QR table guests, but Java still validates that `tableId` exists in `dining_tables`, checks dish availability, calculates prices from MySQL, marks the table `OCCUPIED`, and sets `status = PLACED`.

### Question 8: JWT & Stateless Sessions
**Examiner:** *"Why did you configure `SessionCreationPolicy.STATELESS` in `SecurityConfig`?"*
- **Model Answer:** Because our React frontend authenticates via JWT (`Authorization: Bearer <token>`). The server does not keep in-memory HTTP sessions; `JwtAuthenticationFilter` validates the token signature and expiration on every request.

### Question 9: Passwords & DTOs
**Examiner:** *"Why do you return `UserResponse` instead of your `User` entity?"*
- **Model Answer:** `User` contains the hashed `password` field and JPA proxy relationships. Returning a DTO (`UserResponse`) ensures passwords are never serialized to JSON and keeps the API contract clean.

### Question 10: BigDecimal
**Examiner:** *"Why did you use `BigDecimal` instead of `double` for `price`, `taxAmount`, and `grandTotal`?"*
- **Model Answer:** Binary floating-point types like `double` suffer from rounding errors in base-10 currency math. `BigDecimal` with `RoundingMode.HALF_UP` guarantees exact 2-decimal-place financial calculations.

### Question 11: File Uploads
**Examiner:** *"Where are uploaded menu photos saved, and how does React display them?"*
- **Model Answer:** `FileStorageService` validates the image extension (`jpg`, `jpeg`, `png`, `webp`), generates a UUID filename, and saves it to `/app/uploads` (persisted via Docker volume `backend_uploads`). `WebMvcConfig` maps `/uploads/**` to serve those files.

### Question 12: Table Cleanup After Payment
**Examiner:** *"What happens to a Dining Table after the Cashier marks the bill as paid?"*
- **Model Answer:** Inside `BillingService.payBill`, the system creates a `Payment` record, marks `bill.paid = true`, transitions `order.status = PAID`, and automatically resets `table.status` to `AVAILABLE`.

### Question 13: Coupons
**Examiner:** *"How does your coupon system prevent expired or under-minimum discounts?"*
- **Model Answer:** `CouponService.calculateDiscount` verifies in Java that the coupon is `active`, `expiryDate` is not before today, and `order.subtotal >= minOrderAmount`, capping fixed discounts so the total never goes negative.

### Question 14: Docker & Portability
**Examiner:** *"How do you run this entire Java + MySQL + React stack on a brand-new college computer?"*
- **Model Answer:** With Docker Desktop installed, running `docker compose up -d --build` builds the Java 21 backend image (`maven` → `eclipse-temurin:21-jre`), starts `mysql:8.4` with healthchecks, and starts the React Vite container—automatically seeding the schema and demo accounts.

### Question 15: React + Java Course Fit
**Examiner:** *"This is a Java course project — why did you include React?"*
- **Model Answer:** React is approved by the department solely as a decoupled UI client. All core business logic—authentication, JWT security, validation, reservation conflict checks, state machines, billing math, analytics queries, and MySQL persistence—lives in the Java 21 Spring Boot backend.
