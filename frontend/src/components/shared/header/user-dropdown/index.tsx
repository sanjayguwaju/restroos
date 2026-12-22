import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronDownIcon, LogOutIcon, UserCircleIcon } from "@/icons";
import { cn } from "@/utils";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

export default function UserDropdown() {
  const { user, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate("/signin", { replace: true });
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger className="dropdown-toggle flex items-center text-gray-700 dark:text-gray-300">
        <span className="me-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-xs font-bold text-white">
          {initials}
        </span>

        <span className="me-1 hidden text-sm font-medium sm:block">
          {user.fullName}
        </span>

        <ChevronDownIcon
          className={cn(
            "size-4 text-gray-500 duration-200 dark:text-gray-400",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={12} className="w-64 p-3">
        <div className="px-3 py-2">
          <span className="block text-sm font-semibold text-gray-900 dark:text-white">
            {user.fullName}
          </span>
          <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
            {user.email}
          </span>
          <span className="mt-1 inline-block rounded bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
            {user.role}
            {user.staffType ? ` · ${user.staffType}` : ""}
          </span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link to={getDashboardPath(user.role)} />}>
          <UserCircleIcon className="size-5" />
          My Dashboard
        </DropdownMenuItem>

        <DropdownMenuItem render={<Link to="/profile" />}>
          <UserCircleIcon className="size-5" />
          My Profile
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          <LogOutIcon className="size-5" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
