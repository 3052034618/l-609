import { forwardRef, useState, useEffect } from "react";
import {
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type AlertVariant = "info" | "success" | "warning" | "error";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  description?: string;
  dismissible?: boolean;
  showIcon?: boolean;
}

const variantStyles: Record<AlertVariant, {
  bg: string;
  border: string;
  iconBg: string;
  iconColor: string;
  titleColor: string;
  descriptionColor: string;
  icon: React.ElementType;
}> = {
  info: {
    bg: "bg-sky-50 dark:bg-sky-900/20",
    border: "border-sky-200 dark:border-sky-800",
    iconBg: "bg-sky-100 dark:bg-sky-900/50",
    iconColor: "text-sky-600 dark:text-sky-400",
    titleColor: "text-sky-800 dark:text-sky-200",
    descriptionColor: "text-sky-700 dark:text-sky-300",
    icon: Info,
  },
  success: {
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-100 dark:bg-emerald-900/50",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    titleColor: "text-emerald-800 dark:text-emerald-200",
    descriptionColor: "text-emerald-700 dark:text-emerald-300",
    icon: CheckCircle,
  },
  warning: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-100 dark:bg-amber-900/50",
    iconColor: "text-amber-600 dark:text-amber-400",
    titleColor: "text-amber-800 dark:text-amber-200",
    descriptionColor: "text-amber-700 dark:text-amber-300",
    icon: AlertTriangle,
  },
  error: {
    bg: "bg-red-50 dark:bg-red-900/20",
    border: "border-red-200 dark:border-red-800",
    iconBg: "bg-red-100 dark:bg-red-900/50",
    iconColor: "text-red-600 dark:text-red-400",
    titleColor: "text-red-800 dark:text-red-200",
    descriptionColor: "text-red-700 dark:text-red-300",
    icon: AlertCircle,
  },
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = "info",
      title,
      description,
      dismissible = false,
      showIcon = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = useState(true);
    const styles = variantStyles[variant];
    const Icon = styles.icon;

    if (!isVisible) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex items-start gap-4 p-4 rounded-xl border transition-all duration-300 animate-slide-up",
          styles.bg,
          styles.border,
          className
        )}
        {...props}
      >
        {showIcon && (
          <div
            className={cn(
              "flex-shrink-0 p-2 rounded-lg",
              styles.iconBg
            )}
          >
            <Icon className={cn("w-5 h-5", styles.iconColor)} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className={cn("font-semibold text-sm", styles.titleColor)}>
              {title}
            </h4>
          )}
          {description && (
            <p className={cn("text-sm mt-1", styles.descriptionColor)}>
              {description}
            </p>
          )}
          {children && (
            <div className={cn("text-sm mt-2", styles.descriptionColor)}>
              {children}
            </div>
          )}
        </div>
        {dismissible && (
          <button
            onClick={() => setIsVisible(false)}
            className="flex-shrink-0 p-1 rounded-lg hover:bg-white/50 dark:hover:bg-black/20 transition-colors"
          >
            <X className={cn("w-4 h-4", styles.descriptionColor)} />
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = "Alert";

interface AlertBannerProps extends AlertProps {
  sticky?: boolean;
}

export function AlertBanner({
  sticky = false,
  ...props
}: AlertBannerProps) {
  return (
    <div
      className={cn(
        "w-full",
        sticky && "sticky top-0 z-30"
      )}
    >
      <Alert {...props} />
    </div>
  );
}

interface ToastProps extends AlertProps {
  duration?: number;
  onClose?: () => void;
}

export function Toast({
  duration = 5000,
  onClose,
  ...props
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm animate-slide-up">
      <Alert {...props} dismissible />
    </div>
  );
}
