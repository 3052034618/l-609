import { useState, useRef, useEffect, forwardRef } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import dayjs, { Dayjs } from "dayjs";
import { cn } from "@/lib/utils";

type DatePickerVariant = "default" | "filled" | "outlined";
type DatePickerSize = "sm" | "md" | "lg";

interface DatePickerProps {
  variant?: DatePickerVariant;
  size?: DatePickerSize;
  label?: string;
  error?: string;
  helperText?: string;
  value?: Dayjs | null;
  onChange?: (date: Dayjs | null) => void;
  placeholder?: string;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  disabled?: boolean;
  clearable?: boolean;
  format?: string;
  wrapperClassName?: string;
  className?: string;
}

const variantStyles: Record<DatePickerVariant, string> = {
  default:
    "bg-white dark:bg-primary-900 border border-primary-300 dark:border-primary-600 focus:border-gold-500 dark:focus:border-gold-400",
  filled:
    "bg-primary-50 dark:bg-primary-800/50 border border-transparent focus:border-gold-500 dark:focus:border-gold-400",
  outlined:
    "bg-transparent border-2 border-primary-300 dark:border-primary-600 focus:border-gold-500 dark:focus:border-gold-400",
};

const sizeStyles: Record<DatePickerSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      variant = "default",
      size = "md",
      label,
      error,
      helperText,
      value,
      onChange,
      placeholder = "选择日期",
      minDate,
      maxDate,
      disabled = false,
      clearable = true,
      format = "YYYY-MM-DD",
      wrapperClassName,
      className,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState<Dayjs>(value || dayjs());
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
      if (value) {
        setViewDate(value);
      }
    }, [value]);

    const handleDateClick = (date: Dayjs) => {
      if (minDate && date.isBefore(minDate, "day")) return;
      if (maxDate && date.isAfter(maxDate, "day")) return;

      onChange?.(date);
      setIsOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.(null);
    };

    const handlePrevMonth = () => {
      setViewDate(viewDate.subtract(1, "month"));
    };

    const handleNextMonth = () => {
      setViewDate(viewDate.add(1, "month"));
    };

    const renderCalendar = () => {
      const startOfMonth = viewDate.startOf("month");
      const endOfMonth = viewDate.endOf("month");
      const startDay = startOfMonth.day();
      const daysInMonth = endOfMonth.date();

      const days: (Dayjs | null)[] = [];
      for (let i = 0; i < startDay; i++) {
        days.push(null);
      }
      for (let i = 1; i <= daysInMonth; i++) {
        days.push(viewDate.date(i));
      }

      const weekDays = ["日", "一", "二", "三", "四", "五", "六"];

      return (
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-primary-600 dark:text-primary-300" />
            </button>
            <span className="font-semibold text-primary-900 dark:text-white">
              {viewDate.format("YYYY年MM月")}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-primary-600 dark:text-primary-300" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-primary-500 dark:text-primary-400 py-2"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="p-2" />;
              }

              const isSelected = value?.isSame(date, "day");
              const isToday = dayjs().isSame(date, "day");
              const isDisabled =
                (minDate && date.isBefore(minDate, "day")) ||
                (maxDate && date.isAfter(maxDate, "day"));

              return (
                <button
                  key={date.toString()}
                  type="button"
                  onClick={() => handleDateClick(date)}
                  disabled={isDisabled}
                  className={cn(
                    "p-2 text-sm rounded-xl transition-all duration-200",
                    isSelected
                      ? "bg-gradient-to-r from-gold-500 to-gold-600 text-white shadow-lg shadow-gold-500/30"
                      : isToday
                      ? "bg-primary-100 dark:bg-primary-800 text-gold-600 dark:text-gold-400 font-semibold"
                      : "text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800",
                    isDisabled && "opacity-30 cursor-not-allowed"
                  )}
                >
                  {date.date()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-primary-200 dark:border-primary-700 flex justify-between">
            <button
              type="button"
              onClick={() => handleDateClick(dayjs())}
              className="text-sm text-gold-600 dark:text-gold-400 hover:underline font-medium"
            >
              今天
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange?.(null)}
                className="text-sm text-primary-500 dark:text-primary-400 hover:underline"
              >
                清除
              </button>
            )}
          </div>
        </div>
      );
    };

    return (
      <div className={cn("w-full space-y-1.5", wrapperClassName)} ref={containerRef}>
        {label && (
          <label className="block text-sm font-medium text-primary-700 dark:text-primary-300">
            {label}
          </label>
        )}

        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            disabled={disabled}
            className={cn(
              "w-full flex items-center justify-between rounded-xl transition-all duration-200 text-left focus:outline-none focus:ring-2 focus:ring-gold-400/20 disabled:opacity-50 disabled:cursor-not-allowed",
              variantStyles[variant],
              sizeStyles[size],
              error && "border-danger focus:border-danger focus:ring-danger/20",
              className
            )}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary-400" />
              <span
                className={cn(
                  value ? "text-primary-900 dark:text-white" : "text-primary-400"
                )}
              >
                {value ? value.format(format) : placeholder}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {clearable && value && (
                <X
                  className="w-4 h-4 text-primary-400 hover:text-primary-600 transition-colors"
                  onClick={handleClear}
                />
              )}
            </div>
          </button>

          {isOpen && (
            <div className="absolute top-full left-0 mt-2 bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-700 rounded-2xl shadow-2xl overflow-hidden z-50 animate-slide-up min-w-[320px]">
              {renderCalendar()}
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

DatePicker.displayName = "DatePicker";

interface DateRangePickerProps extends Omit<DatePickerProps, "value" | "onChange"> {
  startValue?: Dayjs | null;
  endValue?: Dayjs | null;
  onChange?: (start: Dayjs | null, end: Dayjs | null) => void;
  startPlaceholder?: string;
  endPlaceholder?: string;
}

export function DateRangePicker({
  startValue,
  endValue,
  onChange,
  startPlaceholder = "开始日期",
  endPlaceholder = "结束日期",
  ...props
}: DateRangePickerProps) {
  return (
    <div className="flex items-center gap-3">
      <DatePicker
        value={startValue}
        onChange={(date) => onChange?.(date, endValue)}
        placeholder={startPlaceholder}
        {...props}
      />
      <span className="text-primary-400">至</span>
      <DatePicker
        value={endValue}
        onChange={(date) => onChange?.(startValue, date)}
        placeholder={endPlaceholder}
        minDate={startValue || undefined}
        {...props}
      />
    </div>
  );
}
