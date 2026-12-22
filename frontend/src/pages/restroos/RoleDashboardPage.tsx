import { useAuth } from "@/contexts/AuthContext";
import { adminStatsService, type AdminStatsDTO } from "@/services/adminStatsService";
import { LogOut, Shield, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { Link, useNavigate } from "react-router";

export default function RoleDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStatsDTO | null>(null);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      adminStatsService.getStats().then(setStats).catch(() => {});
    }
  }, [user]);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/signin", { replace: true });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
            <Shield className="h-3.5 w-3.5" />
            {user.role}
            {user.staffType ? ` · ${user.staffType}` : ""}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            Welcome, {user.fullName}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <UserCheck className="h-4 w-4" />
            My Profile
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* ADMIN Real Stats + Navigation + Charts */}
      {user.role === "ADMIN" && (
        <>
          {stats && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <p className="text-xs font-medium text-gray-500">Today&apos;s Sales</p>
                <p className="mt-1 text-2xl font-extrabold text-red-600">
                  Rs. {Number(stats.todaySales).toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Total: Rs. {Number(stats.totalSales).toFixed(2)}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <p className="text-xs font-medium text-gray-500">Today&apos;s Orders</p>
                <p className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-white">
                  {stats.todayOrders}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  All-time: {stats.totalOrders}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <p className="text-xs font-medium text-gray-500">Active Tables</p>
                <p className="mt-1 text-2xl font-extrabold text-amber-600">
                  {stats.activeTables} / {stats.totalTables}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Today&apos;s reservations: {stats.todayReservations}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <p className="text-xs font-medium text-gray-500">Registered Customers</p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                  {stats.totalCustomers}
                </p>
                <p className="mt-1 text-xs text-gray-400">Live from MySQL</p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/admin/menu"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Menu Management</h3>
              <p className="mt-1 text-xs text-gray-500">Categories, dishes, photos &amp; availability</p>
            </Link>
            <Link
              to="/admin/tables"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Dining Tables</h3>
              <p className="mt-1 text-xs text-gray-500">Capacity, status &amp; seating areas</p>
            </Link>
            <Link
              to="/admin/qr-codes"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Table QR Codes</h3>
              <p className="mt-1 text-xs text-gray-500">View &amp; print QR codes for table ordering</p>
            </Link>
            <Link
              to="/admin/staff"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Staff Accounts</h3>
              <p className="mt-1 text-xs text-gray-500">Create Waiter, Chef &amp; Cashier accounts</p>
            </Link>
            <Link
              to="/admin/coupons"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Offers &amp; Coupons</h3>
              <p className="mt-1 text-xs text-gray-500">Create promo codes &amp; discounts</p>
            </Link>
          </div>

          {stats && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
                  Daily Sales (Last 7 Days)
                </h3>
                <ReactApexChart
                  type="bar"
                  height={240}
                  series={[
                    {
                      name: "Sales (Rs.)",
                      data: stats.dailySales.map((d) => Number(d.sales)),
                    },
                  ]}
                  options={{
                    chart: { toolbar: { show: false } },
                    colors: ["#DC2626"],
                    xaxis: { categories: stats.dailySales.map((d) => d.date) },
                  }}
                />
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
                  Top Selling Dishes &amp; Orders by Type
                </h3>
                {stats.topSellingItems.length === 0 ? (
                  <p className="text-sm text-gray-500">No order items recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-gray-100 text-sm">
                    {stats.topSellingItems.map((item) => (
                      <li key={item.name} className="flex justify-between py-2">
                        <span>
                          {item.name}{" "}
                          <span className="text-xs text-gray-400">({item.quantitySold} sold)</span>
                        </span>
                        <span className="font-semibold text-red-600">
                          Rs. {Number(item.revenue).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                  {stats.ordersByType.map((t) => (
                    <span
                      key={t.orderType}
                      className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
                    >
                      {t.orderType}: {t.count}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* CUSTOMER Actions */}
      {user.role === "CUSTOMER" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            to="/menu"
            className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white">Browse Menu</h3>
            <p className="mt-1 text-xs text-gray-500">Order food for dine-in, pickup or delivery</p>
          </Link>
          <Link
            to="/customer/orders"
            className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white">My Orders</h3>
            <p className="mt-1 text-xs text-gray-500">Track live order status and history</p>
          </Link>
          <Link
            to="/customer/reservations"
            className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white">Book a Table</h3>
            <p className="mt-1 text-xs text-gray-500">Reserve a dining table or manage bookings</p>
          </Link>
        </div>
      )}

      {/* STAFF / ADMIN Operational Actions */}
      {(user.role === "STAFF" || user.role === "ADMIN") && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(user.role === "ADMIN" || user.staffType === "CHEF") && (
            <Link
              to="/staff/kitchen"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Kitchen Queue</h3>
              <p className="mt-1 text-xs text-gray-500">Prepare incoming orders &amp; mark Ready</p>
            </Link>
          )}
          {(user.role === "ADMIN" || user.staffType === "WAITER") && (
            <>
              <Link
                to="/staff/orders"
                className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <h3 className="font-semibold text-gray-900 dark:text-white">Table Orders</h3>
                <p className="mt-1 text-xs text-gray-500">Serve ready dishes to guests</p>
              </Link>
              <Link
                to="/staff/create-order"
                className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <h3 className="font-semibold text-gray-900 dark:text-white">Create Dine-In Order</h3>
                <p className="mt-1 text-xs text-gray-500">Place walk-in table order</p>
              </Link>
            </>
          )}
          {(user.role === "ADMIN" || user.staffType === "CASHIER") && (
            <Link
              to="/staff/billing"
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">Bills &amp; Payments</h3>
              <p className="mt-1 text-xs text-gray-500">Generate bills, collect pay &amp; print</p>
            </Link>
          )}
          <Link
            to="/staff/reservations"
            className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-red-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white">Reservations</h3>
            <p className="mt-1 text-xs text-gray-500">Confirm or reject table bookings</p>
          </Link>
        </div>
      )}
    </div>
  );
}
