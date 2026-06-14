import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Hotel,
  Sparkles,
  Shield,
  Users,
  Crown,
  UserCheck,
  Eye,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

type LoginRole = "guest" | "waiter" | "supervisor" | "admin";

interface RoleTab {
  value: LoginRole;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const roleTabs: RoleTab[] = [
  {
    value: "guest",
    label: "客人",
    icon: <Users className="w-4 h-4" />,
    description: "预订房间、查看订单",
  },
  {
    value: "waiter",
    label: "服务员",
    icon: <UserCheck className="w-4 h-4" />,
    description: "处理订单、服务客人",
  },
  {
    value: "supervisor",
    label: "主管",
    icon: <Shield className="w-4 h-4" />,
    description: "管理排班、监督运营",
  },
  {
    value: "admin",
    label: "管理员",
    icon: <Crown className="w-4 h-4" />,
    description: "系统管理、数据统计",
  },
];

const defaultCredentials: Record<LoginRole, { username: string; password: string }> = {
  guest: { username: "guest1", password: "123456" },
  waiter: { username: "waiter1", password: "123456" },
  supervisor: { username: "supervisor", password: "123456" },
  admin: { username: "admin", password: "123456" },
};

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<LoginRole>("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const authStore = useAuthStore();

  const from = (location.state as { from?: string })?.from || "/dashboard";

  useEffect(() => {
    const credentials = defaultCredentials[selectedRole];
    setUsername(credentials.username);
    setPassword(credentials.password);
  }, [selectedRole]);

  useEffect(() => {
    if (authStore.isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [authStore.isAuthenticated, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authStore.login({
        username,
        password,
        role: selectedRole as UserRole,
      });
      navigate(from, { replace: true });
    } catch {
    }
  };

  const handleRoleClick = (role: LoginRole) => {
    setSelectedRole(role);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-primary-950">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(212,175,55,0.15),_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(212,175,55,0.1),_transparent_50%)]" />
        <div className="absolute inset-0 opacity-[0.03] bg-noise" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-gold-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold-400/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

        <div className="relative z-10 flex flex-col justify-between h-full p-12 xl:p-16">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-xl shadow-gold-500/30">
              <Hotel className="w-7 h-7 text-primary-900" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white font-display">
                悦享酒店
              </h1>
              <p className="text-sm text-gold-400">Luxury Hotel Management</p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <Badge variant="gold" size="lg" dot pulse>
                <Sparkles className="w-3 h-3" />
                智慧酒店管理系统
              </Badge>
              <h2 className="text-4xl xl:text-5xl font-bold text-white font-display leading-tight">
                以客为尊
                <br />
                <span className="bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent">
                  服务至上
                </span>
              </h2>
              <p className="text-lg text-primary-300 max-w-lg leading-relaxed">
                一站式智能酒店管理平台，集成客房管理、餐饮服务、设备运维、数据分析等核心功能，助力酒店数字化转型。
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-xl">
              {[
                { value: "500+", label: "豪华客房" },
                { value: "99.8%", label: "客户满意度" },
                { value: "24/7", label: "贴心服务" },
              ].map((item) => (
                <Card
                  key={item.label}
                  variant="glass"
                  className="p-5 text-center backdrop-blur-md"
                >
                  <div className="text-2xl xl:text-3xl font-bold bg-gradient-to-r from-gold-400 to-gold-500 bg-clip-text text-transparent">
                    {item.value}
                  </div>
                  <div className="text-xs text-primary-400 mt-1">
                    {item.label}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm text-primary-400">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-gold-500" />
              <span>安全加密传输</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-500" />
              <span>智能AI助手</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-gradient-to-br from-primary-50 via-white to-gold-50/30 dark:from-primary-900 dark:via-primary-800 dark:to-primary-900">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/30">
              <Hotel className="w-6 h-6 text-primary-900" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary-900 dark:text-white font-display">
                悦享酒店
              </h1>
              <p className="text-xs text-gold-600 dark:text-gold-400">
                Luxury Hotel Management
              </p>
            </div>
          </div>

          <Card variant="elevated" className="p-8">
            <div className="space-y-2 mb-8">
              <h2 className="text-2xl font-bold text-primary-900 dark:text-white font-display">
                欢迎回来
              </h2>
              <p className="text-sm text-primary-500 dark:text-primary-400">
                请选择您的角色并登录系统
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 mb-6">
              {roleTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => handleRoleClick(tab.value)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all duration-300",
                    selectedRole === tab.value
                      ? "border-gold-400 bg-gold-50 dark:bg-gold-900/20 text-gold-700 dark:text-gold-400 shadow-lg shadow-gold-500/10"
                      : "border-primary-200 dark:border-primary-700 hover:border-gold-300 dark:hover:border-gold-600 text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                  )}
                >
                  <div
                    className={cn(
                      "p-1.5 rounded-lg",
                      selectedRole === tab.value
                        ? "bg-gold-100 dark:bg-gold-800/30"
                        : "bg-primary-100 dark:bg-primary-800"
                    )}
                  >
                    {tab.icon}
                  </div>
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="mb-6 p-3 rounded-xl bg-primary-50 dark:bg-primary-800/50 border border-primary-200 dark:border-primary-700">
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {roleTabs.find((t) => t.value === selectedRole)?.description}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="账号"
                placeholder="请输入账号"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                size="lg"
                variant="filled"
              />

              <div className="relative">
                <Input
                  label="密码"
                  placeholder="请输入密码"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  size="lg"
                  variant="filled"
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  }
                />
              </div>

              {authStore.error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{authStore.error}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="secondary"
                size="lg"
                fullWidth
                isLoading={authStore.isLoading}
              >
                登 录
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-primary-200 dark:border-primary-700">
              <p className="text-xs text-center text-primary-400 dark:text-primary-500 mb-3">
                测试账号
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-primary-50 dark:bg-primary-800/50 text-center">
                  <span className="text-primary-500 dark:text-primary-400">
                    管理员：
                  </span>
                  <span className="text-primary-700 dark:text-primary-300 font-medium">
                    admin/admin
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-primary-50 dark:bg-primary-800/50 text-center">
                  <span className="text-primary-500 dark:text-primary-400">
                    主管：
                  </span>
                  <span className="text-primary-700 dark:text-primary-300 font-medium">
                    supervisor/123456
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-primary-50 dark:bg-primary-800/50 text-center">
                  <span className="text-primary-500 dark:text-primary-400">
                    服务员：
                  </span>
                  <span className="text-primary-700 dark:text-primary-300 font-medium">
                    waiter/123456
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-primary-50 dark:bg-primary-800/50 text-center">
                  <span className="text-primary-500 dark:text-primary-400">
                    客人：
                  </span>
                  <span className="text-primary-700 dark:text-primary-300 font-medium">
                    guest/123456
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <p className="mt-6 text-center text-xs text-primary-400 dark:text-primary-500">
            © 2025 悦享酒店管理系统 · 以客为尊，服务至上
          </p>
        </div>
      </div>
    </div>
  );
}
