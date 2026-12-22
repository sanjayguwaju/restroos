import NotificationBell from "@/components/restroos/NotificationBell";
import RestroosLogo from "@/components/restroos/RestroosLogo";
import ThemeToggleButton from "@/components/shared/header/theme-toggler";
import UserDropdown from "@/components/shared/header/user-dropdown";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { MenuTwoIcon, XIcon } from "@/icons";
import { UtensilsCrossed } from "lucide-react";
import { Link } from "react-router";

export default function AppHeader() {
  const { openMobile, toggleSidebar } = useSidebar();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 flex w-full shrink-0 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="flex grow items-center justify-between px-4 py-3 xl:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="text-gray-500 lg:size-10 dark:text-gray-400"
            onClick={toggleSidebar}
            aria-label="Toggle Sidebar"
          >
            {openMobile ? (
              <XIcon className="size-5" />
            ) : (
              <MenuTwoIcon className="size-auto! rtl:-scale-x-100" />
            )}
          </Button>

          <Link to="/" className="xl:hidden">
            <RestroosLogo />
          </Link>

          {user && (
            <span className="hidden rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 xl:inline-flex dark:bg-amber-950/40 dark:text-amber-300">
              {user.role}
              {user.staffType ? ` · ${user.staffType}` : ""} Portal
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/menu"
            className="hidden items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-amber-50 sm:inline-flex dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <UtensilsCrossed className="h-3.5 w-3.5 text-red-600" />
            Public Menu
          </Link>

          <ThemeToggleButton />
          <NotificationBell />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}
