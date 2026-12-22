import RestroosLogo from "@/components/restroos/RestroosLogo";
import GridShape from "@/components/shared/grid-shape";
import { Link, Outlet } from "react-router";
import ThemeToggler from "./theme-toggler";

export default function AuthLayout() {
  return (
    <div className="relative z-1 bg-white p-6 sm:p-0 dark:bg-gray-900">
      <div className="relative flex min-h-screen w-full flex-col justify-center sm:p-0 lg:flex-row dark:bg-gray-900">
        <Outlet />
        <div className="relative hidden min-h-screen w-full items-center justify-center bg-[#1F120F] lg:grid lg:w-1/2">
          <div className="z-1 flex h-full items-center justify-center">
            <GridShape />

            <div className="flex max-w-sm flex-col items-center px-6 text-center">
              <Link to="/" className="mb-5 block">
                <RestroosLogo inverted className="scale-125" />
              </Link>
              <p className="mt-2 text-sm leading-relaxed text-amber-100/80">
                Smart Restaurant Management System — Digital QR Menu, Table
                Reservations, Live Kitchen Queue, Automated Billing &amp; Real-Time Analytics.
              </p>
            </div>
          </div>
        </div>

        <div className="fixed inset-e-6 bottom-6 z-50 hidden sm:block">
          <ThemeToggler />
        </div>
      </div>
    </div>
  );
}
