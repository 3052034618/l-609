import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "gradient" | "glass" | "elevated";
  hoverable?: boolean;
}

const variantStyles = {
  default:
    "bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-800",
  gradient:
    "bg-gradient-to-br from-white to-primary-50 dark:from-primary-900 dark:to-primary-950 border border-primary-200 dark:border-primary-800",
  glass:
    "bg-white/70 dark:bg-primary-900/70 backdrop-blur-xl border border-white/20 dark:border-primary-700/50",
  elevated:
    "bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-800 shadow-xl",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = "default", hoverable = false, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl transition-all duration-300",
          variantStyles[variant],
          hoverable &&
            "hover:shadow-2xl hover:-translate-y-1 hover:border-gold-300 dark:hover:border-gold-700 cursor-pointer",
          className
        )}
        {...props}
      >
        {variant === "gradient" && (
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-gold-500/5 to-transparent pointer-events-none" />
        )}
        <div className="relative">{children}</div>
      </div>
    );
  }
);

Card.displayName = "Card";

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("p-6 pb-4 border-b border-primary-100 dark:border-primary-800", className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardHeader.displayName = "CardHeader";

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ children, className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("text-lg font-bold text-primary-900 dark:text-white font-display", className)}
      {...props}
    >
      {children}
    </h3>
  )
);

CardTitle.displayName = "CardTitle";

interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ children, className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-sm text-primary-500 dark:text-primary-400 mt-1", className)}
      {...props}
    >
      {children}
    </p>
  )
);

CardDescription.displayName = "CardDescription";

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-4", className)} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = "CardContent";

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("p-6 pt-4 border-t border-primary-100 dark:border-primary-800", className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = "CardFooter";

interface GradientCardProps extends CardProps {
  gradientFrom?: string;
  gradientTo?: string;
}

export const GradientCard = forwardRef<HTMLDivElement, GradientCardProps>(
  ({ children, gradientFrom = "from-gold-400", gradientTo = "to-gold-600", className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative rounded-2xl p-[2px]", className)}
      {...props}
    >
      <div
        className={cn(
          "absolute inset-0 rounded-2xl bg-gradient-to-br",
          gradientFrom,
          gradientTo
        )}
      />
      <div className="relative bg-white dark:bg-primary-900 rounded-2xl p-6">
        {children}
      </div>
    </div>
  )
);

GradientCard.displayName = "GradientCard";
