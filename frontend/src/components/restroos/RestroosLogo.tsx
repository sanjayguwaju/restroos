import { cn } from "@/utils";

interface RestroosLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export default function RestroosLogo({
  compact = false,
  inverted = false,
  className,
}: RestroosLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-9 w-9 shrink-0 shadow-xs rounded-xl"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#DC2626" />
        <circle cx="32" cy="34" r="16" stroke="#FEF3C7" strokeWidth="3.5" />
        <path
          d="M22 24v10a4 4 0 0 0 8 0V24M26 24v20"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M40 24v20M40 24c3 0 5 3 5 7s-2 6-5 6"
          stroke="#FDE68A"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "text-xl font-extrabold tracking-tight",
              inverted ? "text-white" : "text-gray-900 dark:text-white",
            )}
          >
            Restro<span className={inverted ? "text-amber-300" : "text-red-600"}>os</span>
          </span>
          <span
            className={cn(
              "mt-0.5 text-[10px] font-semibold tracking-wider uppercase",
              inverted ? "text-red-100/80" : "text-amber-700 dark:text-amber-400",
            )}
          >
            Smart Dining
          </span>
        </span>
      )}
    </span>
  );
}
