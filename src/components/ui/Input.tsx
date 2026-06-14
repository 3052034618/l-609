import { forwardRef, useState } from "react";
import { Eye, EyeOff, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type InputVariant = "default" | "filled" | "outlined";
type InputSize = "sm" | "md" | "lg";

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  variant?: InputVariant;
  size?: InputSize;
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showPasswordToggle?: boolean;
  showSearchIcon?: boolean;
  wrapperClassName?: string;
}

const variantStyles: Record<InputVariant, string> = {
  default:
    "bg-white dark:bg-primary-900 border border-primary-300 dark:border-primary-600 focus:border-gold-500 dark:focus:border-gold-400",
  filled:
    "bg-primary-50 dark:bg-primary-800/50 border border-transparent focus:border-gold-500 dark:focus:border-gold-400",
  outlined:
    "bg-transparent border-2 border-primary-300 dark:border-primary-600 focus:border-gold-500 dark:focus:border-gold-400",
};

const sizeStyles: Record<InputSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = "default",
      size = "md",
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      showSearchIcon = false,
      wrapperClassName,
      className,
      type = "text",
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputType = showPasswordToggle && type === "password"
      ? (showPassword ? "text" : "password")
      : type;

    return (
      <div className={cn("w-full space-y-1.5", wrapperClassName)}>
        {label && (
          <label className="block text-sm font-medium text-primary-700 dark:text-primary-300">
            {label}
            {props.required && <span className="text-danger ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {(leftIcon || showSearchIcon) && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400">
              {showSearchIcon ? <Search className="w-4 h-4" /> : leftIcon}
            </div>
          )}
          <input
            ref={ref}
            type={inputType}
            className={cn(
              "w-full rounded-xl transition-all duration-200 text-primary-900 dark:text-white placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20 disabled:opacity-50 disabled:cursor-not-allowed",
              variantStyles[variant],
              sizeStyles[size],
              (leftIcon || showSearchIcon) && "pl-10",
              (rightIcon || showPasswordToggle) && "pr-10",
              error && "border-danger focus:border-danger focus:ring-danger/20",
              className
            )}
            {...props}
          />
          {(rightIcon || showPasswordToggle) && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400">
              {showPasswordToggle && type === "password" ? (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              ) : (
                rightIcon
              )}
            </div>
          )}
        </div>
        {error && (
          <p className="text-sm text-danger flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-danger" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-sm text-primary-500 dark:text-primary-400">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

interface InputGroupProps {
  children: React.ReactNode;
  className?: string;
}

export function InputGroup({ children, className }: InputGroupProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>{children}</div>
  );
}

interface InputAddonProps {
  children: React.ReactNode;
  position?: "left" | "right";
  className?: string;
}

export function InputAddon({
  children,
  position = "left",
  className,
}: InputAddonProps) {
  return (
    <div
      className={cn(
        "px-4 py-2.5 bg-primary-100 dark:bg-primary-800 border border-primary-300 dark:border-primary-600 text-primary-600 dark:text-primary-400 text-sm font-medium",
        position === "left" && "rounded-l-xl border-r-0",
        position === "right" && "rounded-r-xl border-l-0",
        className
      )}
    >
      {children}
    </div>
  );
}
