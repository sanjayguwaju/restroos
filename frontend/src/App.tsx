import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AppLayout from "@/components/layout/app-layout";
import { Error404Page } from "@/pages/main/pages";
import { AuthLayout } from "@/pages/others/auth";
import AdminCouponsPage from "@/pages/restroos/AdminCouponsPage";
import AdminMenuPage from "@/pages/restroos/AdminMenuPage";
import AdminQrCodesPage from "@/pages/restroos/AdminQrCodesPage";
import AdminStaffPage from "@/pages/restroos/AdminStaffPage";
import AdminTablesPage from "@/pages/restroos/AdminTablesPage";
import CartCheckoutPage from "@/pages/restroos/CartCheckoutPage";
import CashierBillingPage from "@/pages/restroos/CashierBillingPage";
import HomePage from "@/pages/restroos/HomePage";
import InvoicePage from "@/pages/restroos/InvoicePage";
import KitchenQueuePage from "@/pages/restroos/KitchenQueuePage";
import LoginPage from "@/pages/restroos/LoginPage";
import MenuPage from "@/pages/restroos/MenuPage";
import MyOrdersPage from "@/pages/restroos/MyOrdersPage";
import ProfilePage from "@/pages/restroos/ProfilePage";
import RegisterPage from "@/pages/restroos/RegisterPage";
import ReservationsPage from "@/pages/restroos/ReservationsPage";
import RoleDashboardPage from "@/pages/restroos/RoleDashboardPage";
import StaffReservationsPage from "@/pages/restroos/StaffReservationsPage";
import TrackOrderPage from "@/pages/restroos/TrackOrderPage";
import WaiterOrderPage from "@/pages/restroos/WaiterOrderPage";
import WaiterOrdersPage from "@/pages/restroos/WaiterOrdersPage";
import "flatpickr/dist/flatpickr.css";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<HomePage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/track" element={<TrackOrderPage />} />
      <Route path="/track/:orderNumber" element={<TrackOrderPage />} />

      {/* Auth Pages */}
      <Route element={<AuthLayout />}>
        <Route path="/signin" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<RegisterPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<RoleDashboardPage />} />
          <Route path="/admin/menu" element={<AdminMenuPage />} />
          <Route path="/admin/tables" element={<AdminTablesPage />} />
          <Route path="/admin/qr-codes" element={<AdminQrCodesPage />} />
          <Route path="/admin/staff" element={<AdminStaffPage />} />
          <Route path="/admin/coupons" element={<AdminCouponsPage />} />
        </Route>
      </Route>

      {/* Staff Routes */}
      <Route element={<ProtectedRoute allowedRoles={["STAFF", "ADMIN"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/staff" element={<RoleDashboardPage />} />
          <Route path="/staff/reservations" element={<StaffReservationsPage />} />
          <Route path="/staff/create-order" element={<WaiterOrderPage />} />
          <Route path="/staff/kitchen" element={<KitchenQueuePage />} />
          <Route path="/staff/orders" element={<WaiterOrdersPage />} />
          <Route path="/staff/billing" element={<CashierBillingPage />} />
        </Route>
        <Route path="/invoice/:billId" element={<InvoicePage />} />
      </Route>

      {/* Customer Routes */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER", "ADMIN"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/customer" element={<RoleDashboardPage />} />
          <Route path="/customer/reservations" element={<ReservationsPage />} />
          <Route path="/customer/cart" element={<CartCheckoutPage />} />
          <Route path="/customer/orders" element={<MyOrdersPage />} />
        </Route>
      </Route>

      {/* Shared Authenticated Profile */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="/error-404" element={<Error404Page />} />
      <Route path="*" element={<Error404Page />} />
    </Routes>
  );
}
