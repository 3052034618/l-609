import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "gold" | "outline";
type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulse?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300 border border-primary-200 dark:border-primary-700",
  success:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800",
  warning:
    "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800",
  danger:
    "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800",
  info:
    "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400 border border-sky-200 dark:border-sky-800",
  gold:
    "bg-gradient-to-r from-gold-50 to-gold-100 text-gold-700 dark:from-gold-900/30 dark:to-gold-800/20 dark:text-gold-400 border border-gold-300 dark:border-gold-700",
  outline:
    "bg-transparent text-primary-600 dark:text-primary-400 border border-primary-300 dark:border-primary-600",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-xs gap-1",
  md: "px-2.5 py-1 text-xs gap-1.5",
  lg: "px-3 py-1.5 text-sm gap-2",
};

const dotColors: Record<BadgeVariant, string> = {
  default: "bg-primary-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-sky-500",
  gold: "bg-gold-500",
  outline: "bg-primary-500",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      children,
      variant = "default",
      size = "md",
      dot = false,
      pulse = false,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center font-medium rounded-full transition-all duration-200",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              dotColors[variant],
              pulse && "animate-pulse"
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

interface StatusBadgeProps extends BadgeProps {
  status: "available" | "occupied" | "maintenance" | "reserved" | "cleaning";
}

type StatusConfig = {
  label: string;
  variant: BadgeVariant;
  dot: boolean;
  pulse: boolean;
};

export function StatusBadge({ status, ...props }: StatusBadgeProps) {
  const statusConfig: Record<StatusBadgeProps["status"], StatusConfig> = {
    available: {
      label: "空闲",
      variant: "success",
      dot: true,
      pulse: true,
    },
    occupied: {
      label: "已入住",
      variant: "danger",
      dot: true,
      pulse: false,
    },
    maintenance: {
      label: "维护中",
      variant: "warning",
      dot: true,
      pulse: true,
    },
    reserved: {
      label: "已预订",
      variant: "info",
      dot: true,
      pulse: false,
    },
    cleaning: {
      label: "清洁中",
      variant: "gold",
      dot: true,
      pulse: true,
    },
  };

  const config = statusConfig[status];

  return (
    <Badge
      variant={config.variant}
      dot={config.dot}
      pulse={config.pulse}
      {...props}
    >
      {config.label}
    </Badge>
  );
}
