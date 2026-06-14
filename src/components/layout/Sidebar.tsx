import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BedDouble,
  Users,
  Calendar,
  CreditCard,
  Settings,
  Bell,
  BarChart3,
  FileText,
  Key,
  Car,
  Utensils,
  ConciergeBell,
  ChevronLeft,
  ChevronRight,
  Building2,
  Building,
  Heart,
  ClipboardList,
  Wrench,
  Zap,
  ChefHat,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles: UserRole[];
}

const menuItems: MenuItem[] = [
  {
    icon: LayoutDashboard,
    label: "仪表盘",
    path: "/dashboard",
    roles: ["admin", "manager", "reception", "staff"],
  },
  {
    icon: BedDouble,
    label: "客房管理",
    path: "/rooms",
    roles: ["admin", "manager", "reception", "staff"],
  },
  {
    icon: Building,
    label: "会议宴会厅",
    path: "/meetings",
    roles: ["admin", "manager", "reception", "staff", "guest"],
  },
  {
    icon: Heart,
    label: "康体设施",
    path: "/wellness",
    roles: ["admin", "manager", "staff", "guest"],
  },
  {
    icon: Utensils,
    label: "餐饮服务",
    path: "/dining",
    roles: ["admin", "manager", "staff", "waiter", "guest"],
  },
  {
    icon: ChefHat,
    label: "厨房订单",
    path: "/dining/kitchen",
    roles: ["admin", "manager", "staff", "waiter"],
  },
  {
    icon: ClipboardList,
    label: "订单中心",
    path: "/orders",
    roles: ["admin", "manager", "reception", "staff"],
  },
  {
    icon: Calendar,
    label: "员工排班",
    path: "/staff/schedule",
    roles: ["admin", "manager", "supervisor"],
  },
  {
    icon: Wrench,
    label: "设备工单",
    path: "/equipment",
    roles: ["admin", "manager", "staff"],
  },
  {
    icon: Zap,
    label: "能耗监控",
    path: "/energy",
    roles: ["admin", "manager"],
  },
  {
    icon: Users,
    label: "宾客管理",
    path: "/guests",
    roles: ["admin", "manager", "reception"],
  },
  {
    icon: CreditCard,
    label: "财务管理",
    path: "/finance",
    roles: ["admin", "manager"],
  },
  {
    icon: BarChart3,
    label: "数据报表",
    path: "/reports",
    roles: ["admin", "manager"],
  },
  {
    icon: Car,
    label: "停车管理",
    path: "/parking",
    roles: ["admin", "manager", "staff"],
  },
  {
    icon: ConciergeBell,
    label: "礼宾服务",
    path: "/concierge",
    roles: ["admin", "manager", "staff"],
  },
  {
    icon: FileText,
    label: "日志记录",
    path: "/logs",
    roles: ["admin", "manager"],
  },
  {
    icon: Key,
    label: "我的预订",
    path: "/my-bookings",
    roles: ["guest"],
  },
  {
    icon: Bell,
    label: "服务请求",
    path: "/services",
    roles: ["guest"],
  },
  {
    icon: Settings,
    label: "系统设置",
    path: "/settings",
    roles: ["admin"],
  },
];

interface SidebarProps {
  role: UserRole;
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ role, collapsed = false, onToggle }: SidebarProps) {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(collapsed);

  const filteredItems = menuItems.filter((item) => item.roles.includes(role));

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
    onToggle?.();
  };

  return (
    <aside
      className={cn(
        "h-screen bg-gradient-to-b from-primary-900 to-primary-950 text-white flex flex-col transition-all duration-300 ease-in-out border-r border-primary-800/50",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-4 flex items-center justify-between border-b border-primary-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/20">
            <Building2 className="w-6 h-6 text-primary-900" />
          </div>
          {!isCollapsed && (
            <div className="animate-fade-in">
              <h1 className="font-display text-xl font-bold bg-gradient-to-r from-white to-gold-300 bg-clip-text text-transparent">
                酒店管理系统
              </h1>
              <p className="text-xs text-primary-400">Hotel Management</p>
            </div>
          )}
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-primary-800/50 transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5 text-gold-400" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-gold-400" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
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
              {!isCollapsed && (
                <span className="font-medium animate-fade-in">{item.label}</span>
              )}
              {isActive && !isCollapsed && (
                <div className="ml-auto w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-primary-800/50">
        <div
          className={cn(
            "flex items-center gap-3 p-3 rounded-xl bg-primary-800/30",
            isCollapsed && "justify-center"
          )}
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold">
            {role === "admin" ? "A" : role === "manager" ? "M" : role === "guest" ? "G" : "S"}
          </div>
          {!isCollapsed && (
            <div className="animate-fade-in">
              <p className="font-medium text-white">
                {role === "admin"
                  ? "管理员"
                  : role === "manager"
                  ? "经理"
                  : role === "reception"
                  ? "前台"
                  : role === "guest"
                  ? "宾客"
                  : "员工"}
              </p>
              <p className="text-xs text-primary-400">在线</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
