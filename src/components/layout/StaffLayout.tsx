import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BedDouble,
  Utensils,
  Car,
  ConciergeBell,
  ClipboardList,
  User,
  Menu,
  X,
  Building2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StaffLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const navItems = [
  { icon: BedDouble, label: "客房服务", path: "/staff/rooms" },
  { icon: Utensils, label: "餐饮服务", path: "/staff/restaurant" },
  { icon: Car, label: "停车服务", path: "/staff/parking" },
  { icon: ConciergeBell, label: "礼宾服务", path: "/staff/concierge" },
  { icon: ClipboardList, label: "任务列表", path: "/staff/tasks" },
];

export function StaffLayout({ children, className }: StaffLayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useState(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  });

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-gold-50/30 dark:from-primary-950 dark:via-primary-900 dark:to-primary-950">
      <div className="flex min-h-screen">
        <aside className="hidden lg:flex w-64 flex-col bg-gradient-to-b from-primary-900 to-primary-950 text-white border-r border-primary-800/50">
          <div className="p-4 border-b border-primary-800/50">
            <Link to="/staff" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/20">
                <Building2 className="w-6 h-6 text-primary-900" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold bg-gradient-to-r from-white to-gold-300 bg-clip-text text-transparent">
                  员工工作平台
                </h1>
                <p className="text-xs text-primary-400">Staff Portal</p>
              </div>
            </Link>
          </div>

          <div className="p-4 border-b border-primary-800/50">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-primary-800/30">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold shadow-lg shadow-gold-500/20">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-white">李服务员</p>
                <div className="flex items-center gap-1 text-xs text-primary-400">
                  <Clock className="w-3 h-3" />
                  <span>当班中</span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-primary-400">当前时间</span>
              <span className="text-lg font-mono font-bold text-gold-400">
                {formatTime(currentTime)}
              </span>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                    isActive
                      ? "bg-gradient-to-r from-gold-500/20 to-gold-600/10 text-gold-300 border border-gold-500/30 shadow-lg shadow-gold-500/10"
                      : "text-primary-300 hover:bg-primary-800/50 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-5 h-5 flex-shrink-0 transition-transform duration-200",
                      isActive ? "text-gold-400" : "group-hover:scale-110"
                    )}
                  />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <div className="ml-auto w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-primary-800/50">
            <div className="p-4 rounded-xl bg-gradient-to-r from-gold-500/20 to-gold-600/10 border border-gold-500/30">
              <p className="text-sm text-gold-300 font-medium">今日任务</p>
              <p className="text-2xl font-bold text-white mt-1">
                12 <span className="text-sm font-normal text-primary-400">项</span>
              </p>
              <div className="mt-2 h-2 bg-primary-800 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-gradient-to-r from-gold-400 to-gold-600 rounded-full" />
              </div>
              <p className="text-xs text-primary-400 mt-2">已完成 8 项</p>
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-40 bg-white/80 dark:bg-primary-900/80 backdrop-blur-xl border-b border-primary-200/50 dark:border-primary-800/50">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 transition-colors lg:hidden"
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6 text-primary-600 dark:text-primary-300" />
                  ) : (
                    <Menu className="w-6 h-6 text-primary-600 dark:text-primary-300" />
                  )}
                </button>
                <div>
                  <h2 className="text-xl font-bold text-primary-900 dark:text-white font-display">
                    员工工作台
                  </h2>
                  <p className="text-sm text-primary-500 dark:text-primary-400 hidden sm:block">
                    高效服务，宾客至上
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gold-50 dark:bg-gold-900/20 rounded-xl border border-gold-200/50 dark:border-gold-800/30">
                  <Clock className="w-4 h-4 text-gold-600 dark:text-gold-400" />
                  <span className="font-mono font-bold text-gold-600 dark:text-gold-400">
                    {formatTime(currentTime)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold shadow-lg shadow-gold-500/20">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-primary-900 dark:text-white">
                      李服务员
                    </p>
                    <p className="text-xs text-success">当班中</p>
                  </div>
                </div>
              </div>
            </div>

            {mobileMenuOpen && (
              <div className="lg:hidden border-t border-primary-200/50 dark:border-primary-800/50 bg-white dark:bg-primary-900 animate-slide-up">
                <nav className="p-4 space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                          isActive
                            ? "bg-gradient-to-r from-gold-500/20 to-gold-600/10 text-gold-600 dark:text-gold-400 border border-gold-500/30"
                            : "text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800/50"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            )}
          </header>

          <main
            className={cn(
              "flex-1 p-4 sm:p-6 lg:p-8 overflow-auto animate-fade-in",
              className
            )}
          >
            {children}
          </main>

          <footer className="py-4 px-6 text-center text-sm text-primary-500 dark:text-primary-400 border-t border-primary-200/50 dark:border-primary-800/50 bg-white/50 dark:bg-primary-900/50 backdrop-blur-sm">
            © 2025 酒店管理系统 · 员工工作平台
          </footer>
        </div>
      </div>
    </div>
  );
}
