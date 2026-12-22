# 🚀 Restroos — Step-by-Step Run & Testing Guide

Follow these steps to launch and verify the entire **Restroos** stack on any machine with **Docker Desktop**.

---

## Step 1: Start the Project

Open a terminal inside the `restroos/` folder and run:

```zsh
docker compose up -d --build
```

Wait ~15–30 seconds on the first run for MySQL and Spring Boot to finish initializing, then verify:

```zsh
curl http://localhost:8080/api/health
```
Expected output:
```json
{"service":"Restroos Backend API","status":"UP","timestamp":"..."}
```

Open **http://localhost:5173** in your browser.

---

## Step 2: Test the Complete End-to-End Flow

### A. Guest QR Ordering & Mock eSewa Auto-Pay (No Login Needed)
1. Open **http://localhost:5173/menu?table=2** (you will see the **QR Table Mode: Table T2** banner).
2. Click **+ Add** on 1–2 dishes, enter your name in the QR cart form, and click **Place Table Order**.
3. You are redirected to **/track/ORD-...** showing live status (`PLACED`).
4. Click **Pay Online with eSewa (Auto-Accept)** → wait 3 seconds (or click **Confirm & Pay Now**) → payment auto-accepts and status becomes `PAID`!

### B. Kitchen → Waiter → Cashier Flow
1. Go to **http://localhost:5173/signin** and click **Use** next to **Chef** (`chef@restroos.com`), then click **Sign In**.
2. Open **Kitchen Queue** (`/staff/kitchen`), check the notification bell (powered by **Redis Pub/Sub + SSE**), and click **Start Preparing** → **Mark Ready**.
3. Logout, sign in with **Use** → **Waiter** (`waiter@restroos.com`), open **Table Orders** (`/staff/orders`), and click **Mark Served**.
4. Logout, sign in with **Use** → **Cashier** (`cashier@restroos.com`), open **Bills & Payments** (`/staff/billing`):
   - Enter coupon `WELCOME10` on an unbilled order and click **Generate Bill**.
   - Pay with **CASH/CARD/ONLINE** or click **eSewa**, then click **Invoice** to preview/print the receipt.

### C. Customer Reservations (Double-Booking Check)
1. Sign in with **Use** → **Customer** (`sita@example.com`).
2. Open **Book a Table** (`/customer/reservations`), pick `Table T1`, tomorrow's date, and `19:00-20:00` → succeeds (`PENDING`).
3. Submit the exact same table, date, and slot again → blocked with `409 Conflict` double-booking error.

### D. Admin Management & Real Analytics
1. Sign in with **Use** → **Admin** (`admin@restroos.com`).
2. View live **Today's Sales**, **7-Day Sales Bar Chart**, and **Top Selling Dishes** on `/admin`.
3. Explore `/admin/menu`, `/admin/tables`, `/admin/qr-codes` (printable QR cards), `/admin/staff`, and `/admin/coupons`.

---

## Step 3: Troubleshooting

| Issue | Fix |
|---|---|
| `port is already allocated` on `3306`, `8080`, `5173`, or `6380` | Stop the conflicting app/container or adjust host ports in `compose.yaml`. |
| Backend exits before MySQL/Redis is ready | Run `docker compose up -d` again; healthchecks ensure startup order. |
| Frontend can't reach backend API | Verify `http://localhost:8080/api/health` returns `UP` and `VITE_API_URL=http://localhost:8080/api`. |
| Need a completely clean database | Run `docker compose down -v && docker compose up -d --build`. |
