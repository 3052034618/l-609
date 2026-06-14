import { cn } from "@/lib/utils";
import { Building2 } from "lucide-react";

type LoadingVariant = "spinner" | "dots" | "pulse" | "skeleton" | "screen" | "content";
type LoadingSize = "sm" | "md" | "lg" | "xl";

interface LoadingProps {
  variant?: LoadingVariant;
  size?: LoadingSize;
  text?: string;
  className?: string;
}

const sizeStyles: Record<LoadingSize, string> = {
  sm: "w-4 h-4",
  md: "w-8 h-8",
  lg: "w-12 h-12",
  xl: "w-16 h-16",
};

const dotSizeStyles: Record<LoadingSize, string> = {
  sm: "w-1.5 h-1.5",
  md: "w-2.5 h-2.5",
  lg: "w-3.5 h-3.5",
  xl: "w-4 h-4",
};

export function Loading({
  variant = "spinner",
  size = "md",
  text,
  className,
}: LoadingProps) {
  if (variant === "screen") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-primary-900/80 backdrop-blur-xl">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-gold-400 to-gold-600 rounded-2xl blur-xl opacity-30 animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-2xl">
            <Building2 className="w-10 h-10 text-primary-900 animate-pulse" />
          </div>
        </div>
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center gap-1 mb-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-gold-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <p className="text-primary-600 dark:text-primary-300 font-medium">
            {text || "加载中..."}
          </p>
        </div>
      </div>
    );
  }

  if (variant === "content") {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Spinner size={size} className={className} />
        {text && (
          <p className="mt-4 text-primary-500 dark:text-primary-400">{text}</p>
        )}
      </div>
    );
  }

  if (variant === "skeleton") {
    return <SkeletonLoading text={text} />;
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      {variant === "spinner" && <Spinner size={size} className={className} />}
      {variant === "dots" && <DotsLoading size={size} className={className} />}
      {variant === "pulse" && <PulseLoading size={size} className={className} />}
      {text && (
        <p className="text-primary-500 dark:text-primary-400 text-sm">{text}</p>
      )}
    </div>
  );
}

function Spinner({ size = "md", className }: { size?: LoadingSize; className?: string }) {
  return (
    <div
      className={cn(
        "relative",
        size === "xl" && "w-20 h-20",
        className
      )}
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 opacity-20 animate-ping" />
      <div
        className={cn(
          "relative rounded-full border-2 border-primary-200 dark:border-primary-700 border-t-gold-500 animate-spin",
          sizeStyles[size]
        )}
      />
    </div>
  );
}

function DotsLoading({ size = "md", className }: { size?: LoadingSize; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            "rounded-full bg-gradient-to-br from-gold-400 to-gold-600 animate-bounce",
            dotSizeStyles[size]
          )}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

function PulseLoading({ size = "md", className }: { size?: LoadingSize; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "absolute inset-0 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 animate-ping opacity-40",
          sizeStyles[size]
        )}
      />
      <div
        className={cn(
          "relative rounded-full bg-gradient-to-br from-gold-400 to-gold-600",
          sizeStyles[size]
        )}
      />
    </div>
  );
}

function SkeletonLoading({ text }: { text?: string }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary-200 dark:bg-primary-700" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/3 rounded-lg bg-primary-200 dark:bg-primary-700" />
          <div className="h-3 w-1/2 rounded-lg bg-primary-100 dark:bg-primary-800" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-primary-100 dark:bg-primary-800" />
        ))}
      </div>
      <div className="h-32 rounded-xl bg-primary-100 dark:bg-primary-800" />
      {text && (
        <p className="text-center text-primary-500 dark:text-primary-400">{text}</p>
      )}
    </div>
  );
}

interface ButtonLoadingProps {
  className?: string;
}

export function ButtonLoading({ className }: ButtonLoadingProps) {
  return (
    <svg
      className={cn("animate-spin h-4 w-4", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
