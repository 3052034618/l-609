import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole, LoginCredentials } from '../types';
import { ROLE_HIERARCHY } from '../types';
import { authService } from '../services/auth.service';
import { notificationService } from '../services/notification.service';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  
  login: (credentials: LoginCredentials) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasPermission: (requiredRole: UserRole) => boolean;
  hasAnyPermission: (roles: UserRole[]) => boolean;
  canAccessRoute: (routeRoles: UserRole[]) => boolean;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: authService.getCurrentUser(),
      isLoading: false,
      error: null,
      isAuthenticated: authService.isAuthenticated(),

      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null });
        try {
          const user = await authService.login(credentials);
          set({ user, isAuthenticated: true, isLoading: false });
          
          notificationService.notify({
            type: 'success',
            title: '登录成功',
            message: `欢迎回来，${user.name}！`,
          });
          
          return user;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '登录失败';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      logout: () => {
        authService.logout();
        set({ user: null, isAuthenticated: false, error: null });
        
        notificationService.notify({
          type: 'info',
          title: '已退出登录',
          message: '您已安全退出系统',
        });
      },

      refreshUser: async () => {
        set({ isLoading: true });
        try {
          const user = await authService.refreshCurrentUser();
          set({ user, isLoading: false });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '刷新用户信息失败';
          set({ error: errorMessage, isLoading: false });
        }
      },

      hasPermission: (requiredRole: UserRole) => {
        return authService.hasPermission(requiredRole);
      },

      hasAnyPermission: (roles: UserRole[]) => {
        return authService.hasAnyPermission(roles);
      },

      canAccessRoute: (routeRoles: UserRole[]) => {
        return authService.canAccessRoute(routeRoles);
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export const useCurrentUser = () => useAuthStore(state => state.user);
export const useIsAuthenticated = () => useAuthStore(state => state.isAuthenticated);
export const useIsLoading = () => useAuthStore(state => state.isLoading);
export const useAuthError = () => useAuthStore(state => state.error);

export const usePermission = (requiredRole: UserRole) => {
  return useAuthStore(state => state.hasPermission(requiredRole));
};

export const useRole = () => {
  return useAuthStore(state => state.user?.role);
};

export const useIsGuest = () => {
  return useAuthStore(state => state.user?.role === 'guest');
};

export const useIsWaiter = () => {
  return useAuthStore(state => state.user?.role === 'waiter');
};

export const useIsSupervisor = () => {
  return useAuthStore(state => state.user?.role === 'supervisor');
};

export const useIsAdmin = () => {
  return useAuthStore(state => state.user?.role === 'admin');
};

export const getRoleHierarchy = (role: UserRole): number => {
  return ROLE_HIERARCHY[role];
};
