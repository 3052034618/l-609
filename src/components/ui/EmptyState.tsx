import {
  Inbox,
  Search,
  Calendar,
  Users,
  BedDouble,
  AlertCircle,
  Plus,
} from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

type EmptyStateVariant = "default" | "search" | "no-data" | "no-results" | "error";

interface EmptyStateProps {
  variant?: EmptyStateVariant;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  iconClassName?: string;
}

const variantConfig: Record<EmptyStateVariant, {
  icon: React.ReactNode;
  iconBg: string;
}> = {
  default: {
    icon: <Inbox className="w-12 h-12" />,
    iconBg: "bg-primary-100 text-primary-500 dark:bg-primary-800 dark:text-primary-400",
  },
  search: {
    icon: <Search className="w-12 h-12" />,
    iconBg: "bg-sky-100 text-sky-500 dark:bg-sky-900/50 dark:text-sky-400",
  },
  "no-data": {
    icon: <Calendar className="w-12 h-12" />,
    iconBg: "bg-gold-100 text-gold-500 dark:bg-gold-900/50 dark:text-gold-400",
  },
  "no-results": {
    icon: <Search className="w-12 h-12" />,
    iconBg: "bg-amber-100 text-amber-500 dark:bg-amber-900/50 dark:text-amber-400",
  },
  error: {
    icon: <AlertCircle className="w-12 h-12" />,
    iconBg: "bg-red-100 text-red-500 dark:bg-red-900/50 dark:text-red-400",
  },
};

export function EmptyState({
  variant = "default",
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  iconClassName,
}: EmptyStateProps) {
  const config = variantConfig[variant];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in",
        className
      )}
    >
      <div
        className={cn(
          "relative mb-6",
        )}
      >
        <div
          className={cn(
            "absolute inset-0 rounded-3xl blur-xl opacity-30",
            config.iconBg.includes("primary") && "bg-primary-400",
            config.iconBg.includes("gold") && "bg-gold-400",
            config.iconBg.includes("sky") && "bg-sky-400",
            config.iconBg.includes("amber") && "bg-amber-400",
            config.iconBg.includes("red") && "bg-red-400",
          )}
        />
        <div
          className={cn(
            "relative w-24 h-24 rounded-3xl flex items-center justify-center",
            config.iconBg,
            iconClassName
          )}
        >
          {icon || config.icon}
        </div>
      </div>

      <h3 className="text-xl font-bold text-primary-900 dark:text-white font-display mb-2">
        {title}
      </h3>

      {description && (
        <p className="max-w-md text-primary-500 dark:text-primary-400 mb-8">
          {description}
        </p>
      )}

      {action && (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={action.icon || <Plus className="w-4 h-4" />}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
          {secondaryAction && (
            <Button
              variant="ghost"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

interface EmptyRoomsProps {
  onRefresh?: () => void;
}

export function EmptyRooms({ onRefresh }: EmptyRoomsProps) {
  return (
    <EmptyState
      icon={<BedDouble className="w-12 h-12" />}
      title="暂无客房数据"
      description="当前没有可用的客房信息，请添加客房或检查筛选条件。"
      action={{
        label: "添加客房",
        onClick: () => {},
      }}
      secondaryAction={
        onRefresh
          ? {
              label: "刷新列表",
              onClick: onRefresh,
            }
          : undefined
      }
      iconClassName="bg-gold-100 text-gold-500 dark:bg-gold-900/50 dark:text-gold-400"
    />
  );
}

interface EmptyGuestsProps {
  onAdd?: () => void;
}

export function EmptyGuests({ onAdd }: EmptyGuestsProps) {
  return (
    <EmptyState
      icon={<Users className="w-12 h-12" />}
      title="暂无宾客记录"
      description="当前没有宾客入住记录，点击下方按钮添加新的宾客。"
      action={
        onAdd
          ? {
              label: "添加宾客",
              onClick: onAdd,
            }
          : undefined
      }
      iconClassName="bg-sky-100 text-sky-500 dark:bg-sky-900/50 dark:text-sky-400"
    />
  );
}

interface EmptyBookingsProps {
  onNew?: () => void;
}

export function EmptyBookings({ onNew }: EmptyBookingsProps) {
  return (
    <EmptyState
      variant="no-data"
      title="暂无预订记录"
      description="当前没有任何预订信息，您可以创建新的预订或调整筛选条件。"
      action={
        onNew
          ? {
              label: "新建预订",
              onClick: onNew,
            }
          : undefined
      }
    />
  );
}
