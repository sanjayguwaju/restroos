import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/utils";
import {
  CalendarCheck,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  QrCode,
  Receipt,
  ShoppingCart,
  Tag,
  UserCircle,
  Users,
  UtensilsCrossed,
  Armchair,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import AppSidebarHeader from "./sidebar-header";

interface RestroosNavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

export default function AppSidebar() {
  const { open, isMobile, isHovered } = useSidebar();
  const { pathname } = useLocation();
  const { user, getDashboardPath } = useAuth();

  const showContent = open || isHovered || isMobile;

  const mainItems: RestroosNavItem[] = [];

  if (user) {
    mainItems.push({
      label: "Dashboard",
      path: getDashboardPath(user.role),
      icon: <LayoutDashboard className="h-5 w-5 shrink-0" />,
    });
  }

  if (user?.role === "ADMIN") {
    mainItems.push(
      { label: "Menu & Categories", path: "/admin/menu", icon: <UtensilsCrossed className="h-5 w-5 shrink-0" /> },
      { label: "Dining Tables", path: "/admin/tables", icon: <Armchair className="h-5 w-5 shrink-0" /> },
      { label: "Table QR Codes", path: "/admin/qr-codes", icon: <QrCode className="h-5 w-5 shrink-0" /> },
      { label: "Staff Accounts", path: "/admin/staff", icon: <Users className="h-5 w-5 shrink-0" /> },
      { label: "Offers & Coupons", path: "/admin/coupons", icon: <Tag className="h-5 w-5 shrink-0" /> },
    );
  }

  if (user?.role === "ADMIN" || (user?.role === "STAFF" && user.staffType === "CHEF")) {
    mainItems.push({
      label: "Kitchen Queue",
      path: "/staff/kitchen",
      icon: <ChefHat className="h-5 w-5 shrink-0" />,
    });
  }

  if (user?.role === "ADMIN" || (user?.role === "STAFF" && user.staffType === "WAITER")) {
    mainItems.push(
      { label: "Table Orders", path: "/staff/orders", icon: <ClipboardList className="h-5 w-5 shrink-0" /> },
      { label: "Create Dine-In Order", path: "/staff/create-order", icon: <PlusCircle className="h-5 w-5 shrink-0" /> },
    );
  }

  if (user?.role === "ADMIN" || (user?.role === "STAFF" && user.staffType === "CASHIER")) {
    mainItems.push({
      label: "Bills & Payments",
      path: "/staff/billing",
      icon: <Receipt className="h-5 w-5 shrink-0" />,
    });
  }

  if (user?.role === "ADMIN" || user?.role === "STAFF") {
    mainItems.push({
      label: "Reservations",
      path: "/staff/reservations",
      icon: <CalendarCheck className="h-5 w-5 shrink-0" />,
    });
  }

  if (user?.role === "CUSTOMER") {
    mainItems.push(
      { label: "Browse Menu", path: "/menu", icon: <UtensilsCrossed className="h-5 w-5 shrink-0" /> },
      { label: "Cart & Checkout", path: "/customer/cart", icon: <ShoppingCart className="h-5 w-5 shrink-0" /> },
      { label: "My Orders", path: "/customer/orders", icon: <ClipboardList className="h-5 w-5 shrink-0" /> },
      { label: "Book a Table", path: "/customer/reservations", icon: <CalendarCheck className="h-5 w-5 shrink-0" /> },
    );
  }

  const accountItems: RestroosNavItem[] = [
    { label: "My Profile", path: "/profile", icon: <UserCircle className="h-5 w-5 shrink-0" /> },
    { label: "Public Menu", path: "/menu", icon: <UtensilsCrossed className="h-5 w-5 shrink-0" /> },
  ];

  const renderLink = (item: RestroosNavItem) => {
    const active = pathname === item.path;
    return (
      <li key={`${item.path}-${item.label}`}>
        <Link
          to={item.path}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
            active
              ? "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              : "text-gray-700 hover:bg-amber-50/70 dark:text-gray-300 dark:hover:bg-gray-800",
            !showContent && "justify-center px-2",
          )}
          title={!showContent ? item.label : undefined}
        >
          {item.icon}
          {showContent && <span className="truncate">{item.label}</span>}
        </Link>
      </li>
    );
  };

  return (
    <Sidebar side="left" collapsible="icon">
      <AppSidebarHeader showContent={showContent} />

      <SidebarContent className="overflow-y-auto px-4 pb-6 duration-300 ease-linear">
        <div className="space-y-6">
          <div>
            {showContent && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Restroos Menu
              </p>
            )}
            <ul className="space-y-1">{mainItems.map(renderLink)}</ul>
          </div>

          <div>
            {showContent && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Account
              </p>
            )}
            <ul className="space-y-1">{accountItems.map(renderLink)}</ul>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
