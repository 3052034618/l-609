import type { User, UserRole, LoginCredentials } from '../types';
import { ROLE_HIERARCHY } from '../types';
import { mockService } from '../mock/mock.service';

const STORAGE_KEY = 'hotel_auth_user';
const TOKEN_KEY = 'hotel_auth_token';

export class AuthService {
  private currentUser: User | null = null;

  constructor() {
    this.loadFromStorage();
  }

  async login(credentials: LoginCredentials): Promise<User> {
    const user = await mockService.login(
      credentials.username,
      credentials.password,
      credentials.role
    );

    this.currentUser = user;
    this.saveToStorage(user);

    const token = this.generateToken(user.id);
    localStorage.setItem(TOKEN_KEY, token);

    return user;
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  async refreshCurrentUser(): Promise<User | null> {
    if (!this.currentUser) return null;

    try {
      const user = await mockService.getCurrentUser(this.currentUser.id);
      if (user) {
        this.currentUser = user;
        this.saveToStorage(user);
      }
      return user;
    } catch {
      return this.currentUser;
    }
  }

  hasPermission(requiredRole: UserRole): boolean {
    if (!this.currentUser) return false;
    return ROLE_HIERARCHY[this.currentUser.role] >= ROLE_HIERARCHY[requiredRole];
  }

  hasAnyPermission(roles: UserRole[]): boolean {
    if (!this.currentUser) return false;
    return roles.some(role => this.hasPermission(role));
  }

  isGuest(): boolean {
    return this.currentUser?.role === 'guest';
  }

  isWaiter(): boolean {
    return this.currentUser?.role === 'waiter';
  }

  isSupervisor(): boolean {
    return this.currentUser?.role === 'supervisor';
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }

  canAccessRoute(routeRoles: UserRole[]): boolean {
    if (routeRoles.length === 0) return true;
    return this.hasAnyPermission(routeRoles);
  }

  private saveToStorage(user: User): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user to storage:', e);
    }
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const user = JSON.parse(stored) as User;
        const token = localStorage.getItem(TOKEN_KEY);
        if (token && this.validateToken(token, user.id)) {
          this.currentUser = user;
        } else {
          this.logout();
        }
      }
    } catch (e) {
      console.error('Failed to load user from storage:', e);
      this.logout();
    }
  }

  private generateToken(userId: string): string {
    const payload = {
      userId,
      timestamp: Date.now(),
      random: Math.random().toString(36).substring(2),
    };
    return btoa(JSON.stringify(payload));
  }

  private validateToken(token: string, userId: string): boolean {
    try {
      const payload = JSON.parse(atob(token));
      if (payload.userId !== userId) return false;
      
      const expiration = 24 * 60 * 60 * 1000;
      if (Date.now() - payload.timestamp > expiration) return false;
      
      return true;
    } catch {
      return false;
    }
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }
}

export const authService = new AuthService();
