import { forwardRef, useState, useRef, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

type SelectVariant = "default" | "filled" | "outlined";
type SelectSize = "sm" | "md" | "lg";

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  variant?: SelectVariant;
  size?: SelectSize;
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
  clearable?: boolean;
  wrapperClassName?: string;
}

const variantStyles: Record<SelectVariant, string> = {
  default:
    "bg-white dark:bg-primary-900 border border-primary-300 dark:border-primary-600 focus:border-gold-500 dark:focus:border-gold-400",
  filled:
    "bg-primary-50 dark:bg-primary-800/50 border border-transparent focus:border-gold-500 dark:focus:border-gold-400",
  outlined:
    "bg-transparent border-2 border-primary-300 dark:border-primary-600 focus:border-gold-500 dark:focus:border-gold-400",
};

const sizeStyles: Record<SelectSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      variant = "default",
      size = "md",
      label,
      error,
      helperText,
      options,
      placeholder = "请选择",
      clearable = false,
      wrapperClassName,
      className,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState<string>(value as string || "");
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      setSelectedValue(value as string || "");
    }, [value]);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selectedOption = options.find((opt) => opt.value === selectedValue);

    const handleSelect = (optionValue: string) => {
      if (optionValue === selectedValue) return;
      setSelectedValue(optionValue);
      setIsOpen(false);
      onChange?.({
        target: { value: optionValue },
      } as React.ChangeEvent<HTMLSelectElement>);
    };

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      setSelectedValue("");
      onChange?.({
        target: { value: "" },
      } as React.ChangeEvent<HTMLSelectElement>);
    };

    return (
      <div className={cn("w-full space-y-1.5", wrapperClassName)} ref={containerRef}>
        {label && (
          <label className="block text-sm font-medium text-primary-700 dark:text-primary-300">
            {label}
            {props.required && <span className="text-danger ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => !props.disabled && setIsOpen(!isOpen)}
            className={cn(
              "w-full flex items-center justify-between rounded-xl transition-all duration-200 text-left focus:outline-none focus:ring-2 focus:ring-gold-400/20 disabled:opacity-50 disabled:cursor-not-allowed",
              variantStyles[variant],
              sizeStyles[size],
              error && "border-danger focus:border-danger focus:ring-danger/20",
              className
            )}
            disabled={props.disabled}
          >
            <span
              className={cn(
                selectedValue ? "text-primary-900 dark:text-white" : "text-primary-400"
              )}
            >
              {selectedOption ? (
                <span className="flex items-center gap-2">
                  {selectedOption.icon}
                  {selectedOption.label}
                </span>
              ) : (
                placeholder
              )}
            </span>
            <div className="flex items-center gap-1">
              {clearable && selectedValue && (
                <X
                  className="w-4 h-4 text-primary-400 hover:text-primary-600 transition-colors"
                  onClick={handleClear}
                />
              )}
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-primary-400 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </div>
          </button>

          {isOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-700 rounded-xl shadow-2xl overflow-hidden z-50 animate-slide-up">
              <div className="max-h-60 overflow-y-auto p-1">
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => !option.disabled && handleSelect(option.value)}
                    disabled={option.disabled}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition-colors",
                      option.value === selectedValue
                        ? "bg-gold-50 dark:bg-gold-900/20 text-gold-700 dark:text-gold-400"
                        : "text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-800/50",
                      option.disabled && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {option.icon}
                      {option.label}
                    </span>
                    {option.value === selectedValue && (
                      <Check className="w-4 h-4 text-gold-500" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <select
          ref={ref}
          value={selectedValue}
          onChange={onChange}
          className="hidden"
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>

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

Select.displayName = "Select";
