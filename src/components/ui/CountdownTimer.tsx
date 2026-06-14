import { useState, useEffect, useCallback } from "react";
import { Clock, Play, Pause, RotateCcw, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface CountdownTimerProps {
  initialMinutes?: number;
  onComplete?: () => void;
  onTick?: (seconds: number) => void;
  autoStart?: boolean;
  showControls?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "warning" | "urgent";
  className?: string;
}

export function CountdownTimer({
  initialMinutes = 30,
  onComplete,
  onTick,
  autoStart = false,
  showControls = true,
  size = "md",
  variant = "default",
  className,
}: CountdownTimerProps) {
  const initialSeconds = initialMinutes * 60;
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          const newValue = prev - 1;
          onTick?.(newValue);
          if (newValue <= 0) {
            setIsRunning(false);
            setIsCompleted(true);
            onComplete?.();
          }
          return newValue;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, seconds, onComplete, onTick]);

  const formatTime = useCallback((totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return {
      minutes: mins.toString().padStart(2, "0"),
      seconds: secs.toString().padStart(2, "0"),
    };
  }, []);

  const { minutes, seconds: displaySeconds } = formatTime(seconds);

  const getCurrentVariant = () => {
    if (isCompleted) return "urgent";
    if (seconds <= 60) return "urgent";
    if (seconds <= 300) return "warning";
    return variant;
  };

  const currentVariant = getCurrentVariant();

  const variantStyles = {
    default: {
      bg: "bg-primary-50 dark:bg-primary-900/50",
      border: "border-primary-200 dark:border-primary-700",
      text: "text-primary-700 dark:text-primary-300",
      digitBg: "bg-primary-100 dark:bg-primary-800",
      digitText: "text-primary-900 dark:text-white",
      glow: "",
    },
    warning: {
      bg: "bg-amber-50 dark:bg-amber-900/20",
      border: "border-amber-300 dark:border-amber-700",
      text: "text-amber-700 dark:text-amber-400",
      digitBg: "bg-amber-100 dark:bg-amber-900/50",
      digitText: "text-amber-900 dark:text-amber-200",
      glow: "shadow-lg shadow-amber-500/20",
    },
    urgent: {
      bg: "bg-red-50 dark:bg-red-900/20",
      border: "border-red-300 dark:border-red-700",
      text: "text-red-700 dark:text-red-400",
      digitBg: "bg-red-100 dark:bg-red-900/50",
      digitText: "text-red-900 dark:text-red-200",
      glow: "shadow-lg shadow-red-500/30 animate-pulse",
    },
  };

  const sizeStyles = {
    sm: {
      container: "p-3",
      digit: "text-2xl px-2 py-1",
      separator: "text-lg",
      icon: "w-4 h-4",
    },
    md: {
      container: "p-5",
      digit: "text-4xl px-3 py-2",
      separator: "text-3xl",
      icon: "w-5 h-5",
    },
    lg: {
      container: "p-8",
      digit: "text-6xl px-5 py-3",
      separator: "text-5xl",
      icon: "w-6 h-6",
    },
  };

  const styles = variantStyles[currentVariant];
  const sizes = sizeStyles[size];

  const handleStart = () => {
    if (isCompleted) {
      setSeconds(initialSeconds);
      setIsCompleted(false);
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(initialSeconds);
    setIsCompleted(false);
  };

  const progress = ((initialSeconds - seconds) / initialSeconds) * 100;

  return (
    <div
      className={cn(
        "relative rounded-2xl border transition-all duration-500",
        styles.bg,
        styles.border,
        styles.glow,
        sizes.container,
        className
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-primary-200 dark:bg-primary-700 rounded-t-2xl overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-1000 ease-linear",
            currentVariant === "urgent"
              ? "bg-gradient-to-r from-red-500 to-red-600"
              : currentVariant === "warning"
              ? "bg-gradient-to-r from-amber-500 to-amber-600"
              : "bg-gradient-to-r from-gold-400 to-gold-600"
          )}
          style={{ width: `${100 - progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className={cn(sizes.icon, styles.text)} />
          <span className={cn("text-sm font-medium", styles.text)}>
            {isCompleted ? "时间到！" : isRunning ? "倒计时中..." : "等待开始"}
          </span>
        </div>
        {currentVariant === "urgent" && !isCompleted && (
          <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
            <AlertTriangle className="w-4 h-4 animate-bounce" />
            <span className="text-xs font-medium">即将超时</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 mb-4">
        <div
          className={cn(
            "rounded-xl font-mono font-bold transition-all duration-300",
            styles.digitBg,
            styles.digitText,
            sizes.digit,
            isRunning && currentVariant === "urgent" && "animate-pulse"
          )}
        >
          {minutes[0]}
        </div>
        <div
          className={cn(
            "rounded-xl font-mono font-bold transition-all duration-300",
            styles.digitBg,
            styles.digitText,
            sizes.digit,
            isRunning && currentVariant === "urgent" && "animate-pulse"
          )}
        >
          {minutes[1]}
        </div>
        <span
          className={cn(
            "font-bold animate-pulse",
            styles.digitText,
            sizes.separator
          )}
        >
          :
        </span>
        <div
          className={cn(
            "rounded-xl font-mono font-bold transition-all duration-300",
            styles.digitBg,
            styles.digitText,
            sizes.digit,
            isRunning && currentVariant === "urgent" && "animate-pulse"
          )}
        >
          {displaySeconds[0]}
        </div>
        <div
          className={cn(
            "rounded-xl font-mono font-bold transition-all duration-300",
            styles.digitBg,
            styles.digitText,
            sizes.digit,
            isRunning && currentVariant === "urgent" && "animate-pulse"
          )}
        >
          {displaySeconds[1]}
        </div>
      </div>

      {showControls && (
        <div className="flex items-center justify-center gap-2">
          {!isRunning ? (
            <Button
              variant={isCompleted ? "success" : "secondary"}
              size="sm"
              leftIcon={<Play className="w-4 h-4" />}
              onClick={handleStart}
            >
              {isCompleted ? "重新开始" : "开始"}
            </Button>
          ) : (
            <Button
              variant="warning"
              size="sm"
              leftIcon={<Pause className="w-4 h-4" />}
              onClick={handlePause}
            >
              暂停
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={handleReset}
          >
            重置
          </Button>
        </div>
      )}

      <div className="mt-4 text-center">
        <p className="text-xs text-primary-500 dark:text-primary-400">
          剩余 {Math.ceil(seconds / 60)} 分钟 {seconds % 60} 秒
        </p>
      </div>
    </div>
  );
}

interface MiniTimerProps {
  seconds: number;
  className?: string;
}

export function MiniTimer({ seconds, className }: MiniTimerProps) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const isUrgent = seconds <= 60;
  const isWarning = seconds <= 300;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-sm font-medium transition-all duration-300",
        isUrgent
          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 animate-pulse"
          : isWarning
          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
          : "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300",
        className
      )}
    >
      <Clock className="w-3.5 h-3.5" />
      <span>
        {mins.toString().padStart(2, "0")}:{secs.toString().padStart(2, "0")}
      </span>
    </div>
  );
}
