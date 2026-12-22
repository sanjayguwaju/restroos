# 🍽️ RESTROOS – SMART RESTAURANT MANAGEMENT SYSTEM
### Full AI Prompt (Spring Boot REST API + React + MySQL + Java 21) – All Phases

> **How to use this file**
> 1. Copy everything from "START OF PROMPT" to "END OF PROMPT".
> 2. Paste it into a new chat.
> 3. After each phase works, reply: **"Phase X works. Start Phase Y."**
> 4. If a chat gets too long, open a new chat, paste this prompt again, and add: *"Phases 1 to X are complete. Start Phase Y."*
> 5. **Tell the AI your team size** (solo, 2, or 3) and your experience (for example: "I know MERN, new to Java").
> 6. Need the proposal first? Say: *"Start Phase 0 (proposal)."*
>
> **Mentor note:**
> - The syllabus objective is "application software using JAVA". Get **written approval from the department** for a React frontend before the proposal is submitted.
> - Keep the **Java backend the main part** of the project (business rules, security, billing, database), so the viva stays Java-focused.
> - **Fallback:** if React is not approved, say *"Use Thymeleaf instead of React"* and Phases 4 onward become Thymeleaf pages.

---

## ▶️ START OF PROMPT

Act as an expert Java full-stack developer, software architect, UI/UX designer, and university project mentor (Year II Java project).

I want you to build a complete university project named:

**RESTROOS – SMART RESTAURANT MANAGEMENT SYSTEM**

IMPORTANT: Explain everything in simple English. I may know web development (for example MERN), but I am new to Java and Spring Boot. Compare with Node/Express/Mongoose when it helps. Guide me step by step and help me build a real, working project.

---

## 1. TECHNOLOGY STACK (MUST FOLLOW)

**Backend (REST API, Java is the core of the project)**
- Java 21
- Spring Boot (latest stable)
- Spring Web (`@RestController`, JSON)
- Spring Data JPA (Hibernate)
- Spring Security with JWT
- Bean Validation
- Lombok
- Maven

**Database**
- MySQL
- MySQL Workbench

**Frontend (separate project)**
- React (Vite), JavaScript
- React Router
- Axios
- Tailwind CSS (utility styling, theme colors in the Tailwind config)
- shadcn/ui (Button, Card, Dialog, Table, Form, Input, Select, Badge, Tabs, Sheet, Sidebar, Chart, etc.), set up for plain JavaScript (JSX)
- lucide-react (icons)
- Recharts (charts)
- React Context API (auth state + cart state)
- Sonner (toast messages, shadcn's toast component)

**Tools**
- IntelliJ IDEA (backend), VS Code (frontend)
- Postman
- Git (optional)

**DO NOT USE:** Bootstrap / React-Bootstrap, Thymeleaf (unless I ask for the fallback), Node.js/Express backend, MongoDB, Python, Next.js, TypeScript.
Node.js is used ONLY to run the React frontend. All business logic lives in Java.

---

## 2. PROJECT ARCHITECTURE

Two projects inside one main folder:

```
Restroos/
 ├── backend/     Spring Boot REST API  (port 8080)
 └── frontend/    React + Vite          (port 5173)
```

```
backend/src/main/java/com/restroos/
   entity/  repository/  service/  controller/  dto/  enums/  config/  security/  exception/
backend/src/main/resources/application.properties

frontend/src/
   components/  pages/  layouts/  context/  services/  routes/  styles/  assets/
```

- React calls the API with Axios. The API returns JSON.
- Login returns a JWT. React stores it and sends `Authorization: Bearer <token>`.
- Configure CORS for `http://localhost:5173`.
- Backend layers: Controller → Service → Repository → Entity.
- Use DTOs. Never return entities that contain passwords.
- Use a global exception handler with clean JSON errors.
- All routes start with `/api/...`.
- Protect routes by role on BOTH sides: Spring Security (real protection) and React (for navigation).
- **Prices and bill totals are ALWAYS calculated in the Java backend.** React only sends item IDs and quantities, never prices.

---

## 3. PROJECT DESCRIPTION

Restroos is a web-based Restaurant Management System that helps a restaurant manage its menu, tables, reservations, customer orders (dine-in, takeaway, online), kitchen workflow, billing, staff, and sales reports.

**Three user roles:** ADMIN (owner/manager), CUSTOMER, STAFF

STAFF has a `staffType`: **WAITER**, **CHEF**, or **CASHIER**. Each type sees different actions on the same staff dashboard (for example, the chef sees the kitchen queue, the cashier sees bills).

---

## 3A. COURSE CONTEXT AND SCOPE (IMPORTANT)

This is a university course project, NOT a company project.

- **Course:** Computer Project-IV (BIT256CO), Year II, Semester II
- **Course objective:** develop application software using the **JAVA** programming language
- **Group size:** up to 3 students (my team size: **[solo / 2 / 3 - I will tell you]**)
- **Deliverables:** working software + written report + oral presentation
- **Class time:** 3 practical hours per week
- **Final defense:** an OUTSIDE EXAMINER will check the project and ask viva questions
- **Frontend note:** a React frontend needs department approval. Keep the Java backend the main part.

**Marking**

| Marks | Item |
|---|---|
| 10 | Title identification and proposal writing |
| 20 | Mid-term presentation |
| 30 | Pre-final submission and final presentation |
| 40 | Final practical (demo / viva) |
| **100** | **Total** |

**Scope rules you must follow**
1. Build the **MVP modules first**. Build OPTIONAL modules only after the MVP works well.
2. A smaller project that works perfectly is better than a big project that crashes in the demo.
3. Keep the core of the project in Java (Spring Boot).
4. Tell me which modules to skip if my team is small or time is short.
5. Plan every phase around the marking milestones above.
6. Prepare me for viva questions (Spring Boot layers, JPA, REST, JWT, validation, BCrypt, CORS, transactions).
7. Every team member must understand the whole project, not only their own part.

**Module priority**

| Priority | Modules |
|---|---|
| MVP (must finish) | 1 Authentication, 2 Menu, 3 Tables and Reservations, 4 Orders, 5 Billing, 6 Staff Dashboard, 7 Admin Dashboard |
| OPTIONAL | 8 Inventory, 9 Reviews, 10 Offers and Coupons, 11 Staff and Shifts, 12 Notifications |
| KEEP SMALL | 13 AI Menu Assistant (demo mode is enough) |

---

## 4. MODULES

### MODULE 1: Authentication  [✅ MVP]
- Registration (customer), login, logout (JWT)
- Staff accounts are created by ADMIN only (no public staff registration)
- Forgot / reset password (token-based; demo mode shows the token on screen)
- BCrypt password encryption
- Role-based authorization, protected routes in React
- User profile management

### MODULE 2: Menu Management  [✅ MVP]
- Categories (Starters, Main Course, Drinks, Desserts, etc.)
- Menu items: name, description, price, photo, veg / non-veg, preparation time
- Availability toggle (available / sold out)
- Public menu page with search, category filter, and sorting
- Admin: add, edit, delete items and categories

### MODULE 3: Tables and Reservations  [✅ MVP]
- Admin manages tables: number, capacity, status (AVAILABLE, OCCUPIED, RESERVED)
- Customer books a table: date, time slot, number of guests, special request
- **Prevent double booking** of the same table and time slot
- View history, cancel, reschedule
- Staff / admin confirms or rejects reservations

### MODULE 4: Orders  [✅ MVP]
- Cart (React Context) → place order
- Order types: **DINE_IN** (table number), **TAKEAWAY**, **DELIVERY** (address, basic)
- Status flow: `PLACED → CONFIRMED → PREPARING → READY → SERVED/DELIVERED → PAID` (or `CANCELLED`)
- Customer order history and live status
- Waiter can create an order for a table (walk-in customer)
- Add or remove items before the kitchen starts preparing

### MODULE 5: Billing and Payments  [✅ MVP]
- Bill generated from the order: subtotal, tax (for example 13% VAT), service charge, discount, grand total
- Payment methods: CASH, CARD, ONLINE (demo mode, no real payment gateway)
- Cashier marks the bill as paid; the table becomes AVAILABLE again
- Printable invoice page (browser print)

### MODULE 6: Staff Dashboard  [✅ MVP]
- **Chef:** kitchen queue (new orders first), mark PREPARING / READY
- **Waiter:** assigned tables, mark SERVED, create dine-in orders
- **Cashier:** unpaid bills, take payment, print invoice
- Staff profile page

### MODULE 7: Admin Dashboard  [✅ MVP]
- Real stats: today's sales, orders, reservations, customers, top-selling items, active tables
- Manage users, staff, menu, tables, reservations, orders
- Reports and charts: daily / monthly sales, best sellers, orders by type

### MODULE 8: Inventory and Stock  [🟡 OPTIONAL]
- Ingredients / stock items with quantity and low-stock level
- Stock in / stock out records
- Low-stock alert on admin dashboard

### MODULE 9: Reviews and Feedback  [🟡 OPTIONAL]
- Customer rates a menu item or the restaurant after a PAID order
- Admin sees reviews and average ratings

### MODULE 10: Offers and Coupons  [🟡 OPTIONAL]
- Coupon code (percentage or fixed), expiry date, minimum order amount
- Applied at checkout; validated in the backend

### MODULE 11: Staff and Shifts  [🟡 OPTIONAL]
- Shift schedule per staff member
- Simple attendance record

### MODULE 12: Notification System  [🟡 OPTIONAL (basic first)]
- In-app notifications (new order for chef, order ready for waiter, reservation status for customer)
- Bell icon with unread count, mark as read

### MODULE 13: AI Menu Assistant  [🔹 KEEP SMALL (demo mode is enough)]
- Chat page in React; backend endpoint calls an external AI API
- API key only in backend config or environment variable, NEVER in React
- Demo mode with preset answers if no key
- Suggests dishes (veg options, spicy, budget, popular items); no health or allergy guarantees, tell the customer to ask staff about allergies

---

## 5. DATABASE (MySQL + JPA)

Tables: `users`, `staff_profiles`, `menu_categories`, `menu_items`, `dining_tables`, `reservations`, `orders`, `order_items`, `bills`, `payments`, `notifications`, `reviews`, `coupons`, `inventory_items`, `stock_movements`, `shifts`
Also if needed: `password_reset_tokens`

Rules: primary and foreign keys, validation, `createdAt`/`updatedAt`, enums for roles, order status, payment method, table status, one-line explanation of every relationship (useful for the viva). Store money as `BigDecimal`, never `double`.

---

## 6. UI/UX DESIGN

Modern, professional, responsive (desktop, tablet, mobile). Staff pages must work well on a tablet.
- Primary: Tomato red, Secondary: Warm gold / amber, Background: Cream and white, Text: Charcoal
- Rounded cards, soft shadows, modern font (for example Poppins)
- Reusable components built on shadcn/ui: Navbar, Footer, Sidebar, Card, Dialog (modals), Table, MenuItemCard, StatusBadge
- Separate dashboard layout per role
- Search, filters, pagination, form validation
- Sonner toasts, loading spinners / Skeleton, empty states, confirm-delete AlertDialog

**Public pages:** Home, About Us, Menu, Gallery, Contact Us, Login, Registration
**Customer pages:** Dashboard, My Profile, Menu / Order Now, Cart and Checkout, My Orders, Order Tracking, Book a Table, My Reservations, Reviews, AI Menu Assistant
**Staff pages:** Dashboard, My Profile, Kitchen Queue (chef), Table Orders (waiter), Create Order (waiter), Bills and Payments (cashier), Reservations
**Admin pages:** Dashboard, User Management, Staff Management, Menu Management, Category Management, Table Management, Reservation Management, Order Management, Billing, Inventory, Coupons, Reports

(Optional-module pages are built only if that module is built.)

---

## 7. FUNCTIONAL REQUIREMENTS (IMPORTANT)

- This must be a real full-stack app, not just a design
- All forms and buttons work; all important data is saved in MySQL
- Dashboard numbers come from the database (no fake statistics)
- Role-based access works in the backend and the frontend
- Customers can only access their own orders and reservations (ownership checks in the service layer)
- Staff can only perform actions allowed for their `staffType`
- Order and bill totals are calculated in the backend; order status changes follow the allowed flow only
- Use `@Transactional` when saving an order with its items and bill
- File uploads (menu photos) are stored in a local `uploads` folder and served by the backend
- No unfinished important pages

---

## 8. DEVELOPMENT PHASES (ONE AT A TIME)

Work in small steps. After each step, tell me how to test it and WAIT for my confirmation.

### PHASE 0: Title and Proposal (📝 10 marks)
1. Confirm the title and the stack (get department approval for React)
2. Abstract, introduction, problem statement, objectives
3. Scope: MVP modules, optional modules, out of scope
4. System requirements, functional and non-functional requirements
5. Use case diagram and ER diagram (explain how to draw them in draw.io)
6. Feasibility, timeline, team roles, expected outcomes, references
7. Proposal presentation outline (5 to 7 slides)

### PHASE 1: Backend Setup and First Run  (🎤 Mid-term target: Phases 1 to 5)
1. Explain the project and architecture, comparing with Node/Express when useful
2. Software to install: JDK 21, IntelliJ, MySQL + Workbench, Postman, Node.js, Git
3. Create the Spring Boot project (Spring Initializr): Spring Web, Spring Data JPA, MySQL Driver, Validation, Lombok, DevTools. No Spring Security yet
4. Create database `restroos_db`, configure `application.properties`
5. Create `GET /api/health` and test in browser and Postman
6. Common errors table

### PHASE 2: Entities and Repositories  (🎤 Mid-term)
1. Packages, enums, `BaseEntity` (id, createdAt, updatedAt)
2. Entities in groups (explain every relationship in one line):
   - Group 1: User, StaffProfile, PasswordResetToken
   - Group 2: MenuCategory, MenuItem
   - Group 3: DiningTable, Reservation
   - Group 4: Order, OrderItem, Bill, Payment
   - Group 5 (optional): Notification, Review, Coupon, InventoryItem, StockMovement, Shift
3. Check tables in MySQL Workbench
4. Repositories with useful finder methods
5. Final ER diagram from the real tables
(Tell me which groups I can skip if I do not build optional modules.)

### PHASE 3: Security and Auth API  (🎤 Mid-term)
1. Add Spring Security and JJWT to `pom.xml`
2. DTOs: RegisterRequest, LoginRequest, AuthResponse, UserResponse, forgot/reset requests
3. JwtUtil, CustomUserDetailsService, JwtAuthenticationFilter, SecurityConfig (BCrypt, stateless, CORS for localhost:5173)
4. Routes by role: `/api/admin/**`, `/api/staff/**`, `/api/customer/**`; public routes for health, auth, menu
5. Endpoints: register, login, forgot-password, reset-password, `GET/PUT /api/users/me`
6. Global exception handling (clean JSON errors, validation errors)
7. Default ADMIN created on first startup (`CommandLineRunner`)
8. Postman tests: register, login, call with token, call without token (fails), customer calls admin route (403)

### PHASE 4: React Foundation  (🎤 Mid-term)
1. Create the React project with Vite; install Tailwind CSS (with the Vite plugin), set up shadcn/ui for JavaScript (`components.json` with `tsx: false`), then install React Router, Axios, Sonner, Recharts, lucide-react. Add the first shadcn components (button, card, input, dialog, table)
2. Folder structure, Tailwind theme (tomato red, warm gold, cream) using shadcn CSS variables, `components/ui/` for shadcn components
3. Axios instance with token interceptor, AuthContext, ProtectedRoute with roles
4. Navbar, Footer, Sidebar, role-based dashboard layouts
5. Pages: Home, About, Contact, Login, Register (connected to the API)
6. Empty dashboards for the 3 roles showing real user data
7. My Profile page
8. Test the full login flow for all roles

### PHASE 5: Menu and Tables  (🎤 Mid-term)
1. Backend: category CRUD and menu item CRUD with photo upload (admin only for changes, public read)
2. React: public Menu page (search, category filter), Admin Menu and Category Management
3. Backend: dining table CRUD with status and capacity
4. React: Admin Table Management
5. Admin creates staff accounts (with `staffType`)
6. Test with a customer account and an admin account to confirm permissions

### PHASE 6: Reservations and Orders  (🚀 Pre-final, MVP)
1. Backend: reservation booking with **double booking prevention** (explain simply); cancel, reschedule, confirm / reject
2. React: Book a Table, My Reservations, staff and admin reservation pages
3. Backend: place order (items + quantities), backend calculates totals, `@Transactional`
4. React: Cart (Context), Checkout, My Orders, Order Tracking
5. Order status flow with allowed transitions only
6. Waiter creates a dine-in order for a table
7. Test: double booking, invalid status jump, customer reading another customer's order

### PHASE 7: Kitchen, Billing, Admin Dashboard  (🚀 Pre-final, MVP)
1. Staff dashboards by `staffType`: chef kitchen queue, waiter table orders, cashier bills
2. Billing: subtotal, tax, service charge, discount, grand total; payment record; table freed after payment
3. Printable invoice page
4. Admin dashboard with REAL statistics and charts (Recharts); Reports page
5. Basic in-app notifications (bell icon, unread count)
6. UI polish: loading, empty states, responsive layout
7. Test the full MVP flow: customer orders → chef prepares → waiter serves → cashier bills → admin sees the sale

### PHASE 8: Optional Modules  (🚀 Pre-final / Final)
Build only after Phase 7 is stable. Ask me which to build. Suggested order:
1. Coupons  2. Reviews  3. Inventory (stock reduces on order)  4. AI menu assistant (demo mode)  5. Staff shifts
Test each module before starting the next.

### PHASE 9: Testing, Fixes, Final Defense Preparation  (🎓 Final practical: 40 marks)
1. Test every finished module and every role (test case table)
2. Fix common bugs; security review (role, staffType, and ownership checks)
3. Sample data for the demo (menu, tables, staff, a few orders)
4. Demo script (about 10 minutes)
5. Viva preparation for an OUTSIDE EXAMINER: 25 likely questions with simple answers (layers, JPA, REST, JWT, BCrypt, CORS, validation, transactions, double booking, why backend calculates prices, why React with Spring Boot)
6. Defense day checklist: project ZIP, `.sql` export, screen recording, printed report, accounts page, test on the college computer
7. How to run both projects together (`mvn spring-boot:run` and `npm run dev`), or serve the React build from Spring Boot
8. README, final report, presentation outline

---

## 9. PROJECT REPORT AND DOCUMENTATION

The proposal is done in Phase 0. Diagrams are finished after Phase 2. Test cases are written in Phase 9.
Help me prepare: abstract, introduction, problem statement, objectives, scope, literature review, system requirements, functional and non-functional requirements, use case, ER, class, sequence and activity diagrams, database design (data dictionary), system architecture, testing documentation, conclusion, future enhancements.

---

## 10. RULES YOU MUST FOLLOW

1. Use simple English. Compare with Node/Express/React when it helps.
2. Never give too many steps at once.
3. Always say WHERE to create each file (full path and file name).
4. Give complete, copy-paste-ready code.
5. Explain what the code does in simple words.
6. Explain how to run and test it (browser, Postman, console, Workbench).
7. Do not skip important configuration (`pom.xml`, `application.properties`, CORS, security).
8. Keep code clean and beginner-friendly with short comments.
9. Do NOT generate the whole project in one response. Build ONE module at a time.
10. After each step, tell me how to check it works, then WAIT for my confirmation.
11. If I paste an error, help me fix it step by step.
12. Keep responses short and easy to scan.
13. Remind me what could be asked in the viva after finishing each module.
14. Keep the important logic (pricing, billing, status rules, permissions) in the Java backend, not in React.

---

## 11. START NOW

Explain the project in simple English first (short).

First ask me ONE short question: my team size (solo, 2, or 3).

Then start **PHASE 1 ONLY**. Do not move to Phase 2 until I say: **"Phase 1 works. Start Phase 2."**

If I say **"Start Phase 0"**, help me with the proposal first.

## ⏹️ END OF PROMPT

---

## 📌 Quick Reference: Phase Checklist

| Phase | Goal | Marks milestone | Done? |
|---|---|---|---|
| 0 | Title and proposal, use case + ER diagram | 📝 Proposal (10) | ☐ |
| 1 | Backend setup, MySQL, `/api/health` | 🎤 Mid-term (20) | ☐ |
| 2 | Entities, repositories, tables | 🎤 Mid-term (20) | ☐ |
| 3 | JWT security and auth API | 🎤 Mid-term (20) | ☐ |
| 4 | React foundation, login flow, dashboards | 🎤 Mid-term (20) | ☐ |
| 5 | Menu, categories, tables, staff accounts | 🎤 Mid-term (20) | ☐ |
| 6 | Reservations and orders (MVP) | 🚀 Pre-final (30) | ☐ |
| 7 | Kitchen, billing, admin dashboard (MVP) | 🚀 Pre-final (30) | ☐ |
| 8 | Optional modules | 🚀 Pre-final / Final | ☐ |
| 9 | Testing, demo script, viva prep, report | 🎓 Final defense (40) | ☐ |

## 🔁 Handy follow-up messages

- **Proposal first:** `Start Phase 0 (proposal). We are a team of 2.`
- **Continue:** `Phase 1 works. Start Phase 2.`
- **Resume in a new chat:** `Phases 1 to 3 are complete. Start Phase 4. My package is com.restroos.`
- **Error help:** `I got this error: <paste the first red error>. Fix it step by step.`
- **Viva practice:** `Ask me viva questions about my project, one at a time, like an outside examiner, and correct my answers.`
- **Fallback:** `React is not approved. Use Thymeleaf instead of React.`
