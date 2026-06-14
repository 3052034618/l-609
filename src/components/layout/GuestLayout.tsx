import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Key,
  Bell,
  User,
  Menu,
  X,
  Building2,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface GuestLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const navItems = [
  { icon: Home, label: "首页", path: "/guest" },
  { icon: Key, label: "我的预订", path: "/guest/bookings" },
  { icon: Bell, label: "服务请求", path: "/guest/services" },
  { icon: User, label: "个人中心", path: "/guest/profile" },
];

export function GuestLayout({ children, className }: GuestLayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-gold-50/30 dark:from-primary-950 dark:via-primary-900 dark:to-primary-950">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-primary-900/80 backdrop-blur-xl border-b border-primary-200/50 dark:border-primary-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/guest" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/20">
                <Building2 className="w-6 h-6 text-primary-900" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold bg-gradient-to-r from-primary-900 to-gold-600 dark:from-white dark:to-gold-300 bg-clip-text text-transparent">
                  豪华酒店
                </h1>
                <p className="text-xs text-primary-500 dark:text-primary-400">
                  Luxury Hotel
                </p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-r from-gold-500/20 to-gold-600/10 text-gold-600 dark:text-gold-400 border border-gold-500/30"
                        : "text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800/50 hover:text-primary-900 dark:hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold shadow-lg shadow-gold-500/20">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-900 dark:text-white">
                    张先生
                  </p>
                  <p className="text-xs text-primary-500 dark:text-primary-400">
                    VIP会员
                  </p>
                </div>
              </div>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 transition-colors md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6 text-primary-600 dark:text-primary-300" />
                ) : (
                  <Menu className="w-6 h-6 text-primary-600 dark:text-primary-300" />
                )}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-primary-200/50 dark:border-primary-800/50 bg-white dark:bg-primary-900 animate-slide-up">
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
          "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in",
          className
        )}
      >
        {children}
      </main>

      <footer className="bg-gradient-to-r from-primary-900 to-primary-950 text-white py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/20">
                  <Building2 className="w-7 h-7 text-primary-900" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    豪华酒店
                  </h3>
                  <p className="text-xs text-primary-400">Luxury Hotel</p>
                </div>
              </div>
              <p className="text-primary-300 text-sm">
                以客为尊，服务至上。为您提供最优质的住宿体验。
              </p>
            </div>
            <div>
              <h4 className="font-bold text-gold-400 mb-4">联系我们</h4>
              <p className="text-primary-300 text-sm mb-2">
                📞 400-888-8888
              </p>
              <p className="text-primary-300 text-sm mb-2">
                📧 service@luxuryhotel.com
              </p>
              <p className="text-primary-300 text-sm">
                📍 北京市朝阳区建国路88号
              </p>
            </div>
            <div>
              <h4 className="font-bold text-gold-400 mb-4">服务时间</h4>
              <p className="text-primary-300 text-sm mb-2">
                前台服务：24小时
              </p>
              <p className="text-primary-300 text-sm mb-2">
                客房服务：24小时
              </p>
              <p className="text-primary-300 text-sm">
                餐厅：06:30 - 22:00
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-primary-800 text-center text-primary-400 text-sm">
            © 2025 豪华酒店 版权所有
          </div>
        </div>
      </footer>
    </div>
  );
}
