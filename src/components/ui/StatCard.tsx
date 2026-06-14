import { useState, useEffect, useRef } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  prefix?: string;
  description?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon?: React.ReactNode;
  color?: "primary" | "secondary" | "success" | "warning" | "danger";
  className?: string;
  animate?: boolean;
}

const colorStyles = {
  primary: "from-primary-500 to-primary-700",
  secondary: "from-gold-400 to-gold-600",
  success: "from-emerald-500 to-emerald-700",
  warning: "from-amber-500 to-amber-700",
  danger: "from-red-500 to-red-700",
};

const iconBgStyles = {
  primary: "bg-primary-500/10 text-primary-600 dark:text-primary-400",
  secondary: "bg-gold-500/10 text-gold-600 dark:text-gold-400",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  danger: "bg-red-500/10 text-red-600 dark:text-red-400",
};

function useCountUp(end: number, duration = 1500, start = 0) {
  const [count, setCount] = useState(start);
  const countRef = useRef(start);
  const startTimeRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(easeOutQuart * (end - start) + start);

      if (currentCount !== countRef.current) {
        countRef.current = currentCount;
        setCount(currentCount);
      }

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [end, duration, start]);

  return count;
}

export function StatCard({
  title,
  value,
  suffix = "",
  prefix = "",
  description,
  trend,
  trendValue,
  icon,
  color = "primary",
  className,
  animate = true,
}: StatCardProps) {
  const animatedValue = useCountUp(value);
  const displayValue = animate ? animatedValue : value;

  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + "万";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "k";
    }
    return num.toLocaleString();
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-800 p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 group",
        className
      )}
    >
      <div
        className={cn(
          "absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform duration-500 group-hover:scale-150",
          colorStyles[color]
        )}
      />

      <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-primary-500 dark:text-primary-400">
              {title}
            </p>
            <div className="mt-2 flex items-baseline gap-1">
              {prefix && (
                <span className="text-2xl font-bold text-primary-400 dark:text-primary-500">
                  {prefix}
                </span>
              )}
              <span
                className={cn(
                  "text-4xl font-bold bg-gradient-to-r bg-clip-text text-transparent animate-count-up",
                  colorStyles[color]
                )}
              >
                {formatNumber(displayValue)}
              </span>
              {suffix && (
                <span className="text-lg font-medium text-primary-500 dark:text-primary-400 ml-1">
                  {suffix}
                </span>
              )}
            </div>
            {description && (
              <p className="mt-2 text-sm text-primary-500 dark:text-primary-400">
                {description}
              </p>
            )}
          </div>

          {icon && (
            <div
              className={cn(
                "p-3 rounded-xl transition-transform duration-300 group-hover:scale-110",
                iconBgStyles[color]
              )}
            >
              {icon}
            </div>
          )}
        </div>

        {trend && trendValue && (
          <div className="mt-4 flex items-center gap-2">
            {trend === "up" && (
              <div className="flex items-center gap-1 text-success">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">{trendValue}</span>
              </div>
            )}
            {trend === "down" && (
              <div className="flex items-center gap-1 text-danger">
                <TrendingDown className="w-4 h-4" />
                <span className="text-sm font-medium">{trendValue}</span>
              </div>
            )}
            {trend === "neutral" && (
              <div className="flex items-center gap-1 text-primary-500 dark:text-primary-400">
                <Minus className="w-4 h-4" />
                <span className="text-sm font-medium">{trendValue}</span>
              </div>
            )}
            <span className="text-xs text-primary-400">较昨日</span>
          </div>
        )}
      </div>
    </div>
  );
}
