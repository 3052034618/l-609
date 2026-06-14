import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface AppLayoutProps {
  children: React.ReactNode;
  role?: UserRole;
  title?: string;
  className?: string;
}

export function AppLayout({
  children,
  role = "admin",
  title,
  className,
}: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-primary-50 via-white to-gold-50/30 dark:from-primary-950 dark:via-primary-900 dark:to-primary-950">
      <div className="hidden lg:block">
        <Sidebar
          role={role}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-primary-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:hidden transition-transform duration-300",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar role={role} />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <Header title={title} onMenuClick={() => setMobileMenuOpen(true)} />

        <main
          className={cn(
            "flex-1 p-4 sm:p-6 lg:p-8 overflow-auto transition-all duration-300",
            className
          )}
        >
          <div className="animate-fade-in">{children}</div>
        </main>

        <footer className="py-4 px-6 text-center text-sm text-primary-500 dark:text-primary-400 border-t border-primary-200/50 dark:border-primary-800/50 bg-white/50 dark:bg-primary-900/50 backdrop-blur-sm">
          <p>
            © 2025 酒店管理系统 · 以客为尊，服务至上 ·{" "}
            <span className="text-gold-600 dark:text-gold-400 font-medium">
              Luxury Hotel Management System
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}
