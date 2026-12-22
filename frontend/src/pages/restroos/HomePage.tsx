import RestroosLogo from "@/components/restroos/RestroosLogo";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight, ChefHat, QrCode, ShieldCheck } from "lucide-react";
import { Link } from "react-router";

export default function HomePage() {
  const { user, getDashboardPath } = useAuth();

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-gray-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-amber-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/">
            <RestroosLogo />
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              to="/menu"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-amber-50"
            >
              Menu
            </Link>
            {user ? (
              <Link
                to={getDashboardPath(user.role)}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-amber-50"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold text-amber-800">
            Smart Restaurant Management System
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Manage Menus, Tables, Kitchen &amp; Billing in{" "}
            <span className="text-red-600">One Place</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Powered by a Java 21 + Spring Boot REST API and React. Role-based
            workflows for Customers, Waiters, Chefs, Cashiers, and Admins.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? getDashboardPath(user.role) : "/signin"}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-red-700"
            >
              {user ? "Open My Dashboard" : "Sign In to Restroos"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-6 py-3 text-base font-semibold text-gray-800 transition hover:bg-amber-50"
              >
                Create Customer Account
              </Link>
            )}
          </div>
        </div>

        {/* Feature highlights */}
        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <QrCode className="h-8 w-8 text-red-600" />
            <h3 className="mt-4 text-lg font-semibold">Digital QR Menu</h3>
            <p className="mt-1.5 text-sm text-gray-600">
              Guests scan a table QR code to browse dishes and send orders
              straight to the kitchen.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <ChefHat className="h-8 w-8 text-amber-600" />
            <h3 className="mt-4 text-lg font-semibold">Live Staff Workflow</h3>
            <p className="mt-1.5 text-sm text-gray-600">
              Dedicated views for Chefs (kitchen queue), Waiters (table orders),
              and Cashiers (billing).
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <ShieldCheck className="h-8 w-8 text-emerald-600" />
            <h3 className="mt-4 text-lg font-semibold">Java-Secured Core</h3>
            <p className="mt-1.5 text-sm text-gray-600">
              JWT authentication, BCrypt passwords, and backend-calculated
              prices and bills.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
