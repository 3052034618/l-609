import { useState, useEffect } from "react";
import {
  Bell,
  Search,
  Moon,
  Sun,
  Settings,
  LogOut,
  User,
  ChevronDown,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "warning" | "success";
}

interface HeaderProps {
  title?: string;
  onMenuClick?: () => void;
  className?: string;
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    title: "新预订",
    message: "101房间有新的预订请求",
    time: "5分钟前",
    read: false,
    type: "info",
  },
  {
    id: 2,
    title: "房间清洁完成",
    message: "203房间已清洁完毕",
    time: "15分钟前",
    read: false,
    type: "success",
  },
  {
    id: 3,
    title: "设备维护提醒",
    message: "305房间空调需要检修",
    time: "1小时前",
    read: true,
    type: "warning",
  },
];

export function Header({ title, onMenuClick, className }: HeaderProps) {
  const [isDark, setIsDark] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState(mockNotifications);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  return (
    <header
      className={cn(
        "h-16 bg-white/80 dark:bg-primary-900/80 backdrop-blur-xl border-b border-primary-200 dark:border-primary-800/50 flex items-center justify-between px-6 sticky top-0 z-40 transition-colors duration-300",
        className
      )}
    >
      <div className="flex items-center gap-4">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 transition-colors lg:hidden"
          >
            <Menu className="w-5 h-5 text-primary-600 dark:text-primary-300" />
          </button>
        )}
        <div>
          <h2 className="text-xl font-bold text-primary-900 dark:text-white font-display">
            {title || "控制面板"}
          </h2>
          <p className="text-sm text-primary-500 dark:text-primary-400 hidden sm:block">
            {formatDate(currentTime)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-primary-100/50 dark:bg-primary-800/50 rounded-xl border border-primary-200/50 dark:border-primary-700/50">
          <Search className="w-4 h-4 text-primary-400" />
          <input
            type="text"
            placeholder="搜索..."
            className="bg-transparent outline-none text-sm text-primary-600 dark:text-primary-300 placeholder:text-primary-400 w-48"
          />
        </div>

        <div className="hidden sm:flex flex-col items-end">
          <span className="text-lg font-mono font-bold text-primary-900 dark:text-white">
            {formatTime(currentTime)}
          </span>
          <span className="text-xs text-gold-600 dark:text-gold-400 font-medium">
            北京时间
          </span>
        </div>

        <button
          onClick={() => setIsDark(!isDark)}
          className="p-2.5 rounded-xl bg-primary-100/50 dark:bg-primary-800/50 hover:bg-primary-200/50 dark:hover:bg-primary-700/50 transition-all duration-300 border border-primary-200/50 dark:border-primary-700/50"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-gold-500" />
          ) : (
            <Moon className="w-5 h-5 text-primary-600" />
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-2.5 rounded-xl bg-primary-100/50 dark:bg-primary-800/50 hover:bg-primary-200/50 dark:hover:bg-primary-700/50 transition-all duration-300 relative border border-primary-200/50 dark:border-primary-700/50"
          >
            <Bell className="w-5 h-5 text-primary-600 dark:text-primary-300" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-danger to-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-primary-900 rounded-2xl shadow-2xl border border-primary-200 dark:border-primary-800 overflow-hidden animate-slide-up z-50">
              <div className="p-4 border-b border-primary-200 dark:border-primary-800 flex items-center justify-between">
                <h3 className="font-bold text-primary-900 dark:text-white">
                  通知中心
                </h3>
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-gold-600 dark:text-gold-400 hover:underline"
                >
                  全部已读
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-4 border-b border-primary-100 dark:border-primary-800/50 hover:bg-primary-50 dark:hover:bg-primary-800/30 transition-colors cursor-pointer",
                      !notification.read && "bg-gold-50/50 dark:bg-gold-900/10"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full mt-2 flex-shrink-0",
                          notification.type === "info" && "bg-accent-500",
                          notification.type === "success" && "bg-success",
                          notification.type === "warning" && "bg-warning"
                        )}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-primary-900 dark:text-white text-sm">
                            {notification.title}
                          </h4>
                          <span className="text-xs text-primary-400">
                            {notification.time}
                          </span>
                        </div>
                        <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-primary-200 dark:border-primary-800">
                <button className="w-full py-2 text-sm text-gold-600 dark:text-gold-400 hover:bg-gold-50 dark:hover:bg-gold-900/20 rounded-lg transition-colors">
                  查看全部通知
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 rounded-xl bg-primary-100/50 dark:bg-primary-800/50 hover:bg-primary-200/50 dark:hover:bg-primary-700/50 transition-all duration-300 border border-primary-200/50 dark:border-primary-700/50"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold shadow-lg shadow-gold-500/20">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-primary-900 dark:text-white">
                管理员
              </p>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                admin@hotel.com
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-primary-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-primary-900 rounded-2xl shadow-2xl border border-primary-200 dark:border-primary-800 overflow-hidden animate-slide-up z-50">
              <div className="p-4 border-b border-primary-200 dark:border-primary-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold text-lg shadow-lg shadow-gold-500/20">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-primary-900 dark:text-white">
                      系统管理员
                    </p>
                    <p className="text-sm text-primary-500 dark:text-primary-400">
                      超级管理员
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-2">
                <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800/50 transition-colors">
                  <User className="w-4 h-4" />
                  <span className="text-sm">个人资料</span>
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800/50 transition-colors">
                  <Settings className="w-4 h-4" />
                  <span className="text-sm">系统设置</span>
                </button>
              </div>
              <div className="p-2 border-t border-primary-200 dark:border-primary-800">
                <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-danger hover:bg-danger/10 transition-colors">
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">退出登录</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
