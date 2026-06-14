import type { Notification, UserRole } from '../types';
import { authService } from './auth.service';

const STORAGE_KEY = 'hotel_notifications';
const MAX_NOTIFICATIONS = 100;

export class NotificationService {
  private listeners: Set<(notifications: Notification[]) => void> = new Set();
  private soundEnabled = true;

  constructor() {
    this.loadFromStorage();
  }

  subscribe(callback: (notifications: Notification[]) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    const notifications = this.getNotifications();
    this.listeners.forEach(callback => callback(notifications));
  }

  async notify(
    notification: Omit<Notification, 'id' | 'createdAt' | 'read'>,
  ): Promise<Notification> {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };

    const notifications = this.loadFromStorage();
    notifications.unshift(newNotification);
    
    if (notifications.length > MAX_NOTIFICATIONS) {
      notifications.splice(MAX_NOTIFICATIONS);
    }

    this.saveToStorage(notifications);
    this.notifyListeners();

    if (this.soundEnabled) {
      this.playNotificationSound(notification.type);
    }

    return newNotification;
  }

  async notifyUser(
    userId: string,
    notification: Omit<Notification, 'id' | 'createdAt' | 'read' | 'userId'>,
  ): Promise<Notification> {
    return this.notify({
      ...notification,
      userId,
    });
  }

  async notifyRole(
    role: UserRole,
    notification: Omit<Notification, 'id' | 'createdAt' | 'read' | 'role'>,
  ): Promise<Notification> {
    return this.notify({
      ...notification,
      role,
    });
  }

  getNotifications(userId?: string, role?: UserRole): Notification[] {
    const all = this.loadFromStorage();
    let filtered = all;

    if (userId) {
      filtered = filtered.filter(n => n.userId === userId || !n.userId);
    }

    if (role) {
      filtered = filtered.filter(n => n.role === role || !n.role);
    }

    return filtered;
  }

  getUnreadCount(userId?: string, role?: UserRole): number {
    const notifications = this.getNotifications(userId, role);
    return notifications.filter(n => !n.read).length;
  }

  markAsRead(notificationId: string): void {
    const notifications = this.loadFromStorage();
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      notifications[index].read = true;
      this.saveToStorage(notifications);
      this.notifyListeners();
    }
  }

  markAllAsRead(userId?: string, role?: UserRole): void {
    const notifications = this.loadFromStorage();
    notifications.forEach(n => {
      if (!n.read) {
        const matchUserId = !userId || n.userId === userId;
        const matchRole = !role || n.role === role;
        if (matchUserId && matchRole) {
          n.read = true;
        }
      }
    });
    this.saveToStorage(notifications);
    this.notifyListeners();
  }

  deleteNotification(notificationId: string): void {
    const notifications = this.loadFromStorage();
    const filtered = notifications.filter(n => n.id !== notificationId);
    this.saveToStorage(filtered);
    this.notifyListeners();
  }

  clearAll(userId?: string, role?: UserRole): void {
    if (!userId && !role) {
      localStorage.removeItem(STORAGE_KEY);
      this.notifyListeners();
      return;
    }

    const notifications = this.loadFromStorage();
    const filtered = notifications.filter(n => {
      const matchUserId = userId && n.userId === userId;
      const matchRole = role && n.role === role;
      return !(matchUserId || matchRole);
    });
    this.saveToStorage(filtered);
    this.notifyListeners();
  }

  clearOld(days: number = 7): void {
    const notifications = this.loadFromStorage();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    const filtered = notifications.filter(n => new Date(n.createdAt) >= cutoff);
    this.saveToStorage(filtered);
    this.notifyListeners();
  }

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  private playNotificationSound(type: Notification['type']): void {
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      const frequencies: Record<Notification['type'], number> = {
        success: 880,
        info: 660,
        warning: 440,
        error: 220,
      };

      oscillator.frequency.value = frequencies[type];
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      console.error('播放通知声音失败:', e);
    }
  }

  async notifyBookingLockExpired(bookingId: string): Promise<Notification> {
    return this.notify({
      type: 'warning',
      title: '预订已超时',
      message: '您的预订锁定已超时，房源已自动释放',
      actionUrl: `/rooms/booking`,
    });
  }

  async notifyKitchenOrderTimeout(orderId: string): Promise<Notification> {
    return this.notifyRole('supervisor', {
      type: 'error',
      title: '厨房订单超时',
      message: `订单 ${orderId} 已超时15分钟未处理，已自动升级`,
      actionUrl: `/dining/kitchen`,
    });
  }

  async notifyWorkOrderTimeout(workOrderId: string): Promise<Notification> {
    return this.notifyRole('supervisor', {
      type: 'error',
      title: '设备工单超时',
      message: `工单 ${workOrderId} 已超时48小时未处理，已自动升级`,
      actionUrl: `/equipment`,
    });
  }

  async notifyScheduleApprovalTimeout(scheduleId: string): Promise<Notification> {
    return this.notify({
      type: 'info',
      title: '调班申请已自动生效',
      message: `调班申请 ${scheduleId} 超过24小时未审批，已自动生效`,
      actionUrl: `/staff/schedule`,
    });
  }

  async notifyBookingConfirmed(bookingId: string, resourceType: string): Promise<Notification> {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('用户未登录');

    return this.notifyUser(currentUser.id, {
      type: 'success',
      title: '预订成功',
      message: `您的${resourceType === 'room' ? '客房' : resourceType === 'meeting' ? '会议室' : '康体'}预订已确认`,
      actionUrl: `/orders`,
    });
  }

  async notifyBookingCancelled(bookingId: string): Promise<Notification> {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('用户未登录');

    return this.notifyUser(currentUser.id, {
      type: 'info',
      title: '预订已取消',
      message: '您的预订已取消',
      actionUrl: `/orders`,
    });
  }

  async notifyOrderStatusChanged(orderId: string, status: string): Promise<Notification> {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) throw new Error('用户未登录');

    const statusMap: Record<string, { title: string; type: Notification['type'] }> = {
      preparing: { title: '订单准备中', type: 'info' },
      ready: { title: '订单已就绪', type: 'success' },
      served: { title: '订单已送达', type: 'success' },
      cancelled: { title: '订单已取消', type: 'info' },
      escalated: { title: '订单已升级', type: 'warning' },
    };

    const config = statusMap[status] || { title: '订单状态更新', type: 'info' };

    return this.notifyUser(currentUser.id, {
      ...config,
      message: `订单 ${orderId} 状态已更新`,
      actionUrl: `/dining`,
    });
  }

  async notifyUserFrozen(userId: string, frozenUntil: Date): Promise<Notification> {
    return this.notifyUser(userId, {
      type: 'error',
      title: '账户已被冻结',
      message: `由于累计3次违约，您的账户已被冻结至 ${frozenUntil.toLocaleDateString()}`,
    });
  }

  async notifyEquipmentAlert(equipmentId: string, equipmentName: string): Promise<Notification> {
    return this.notifyRole('supervisor', {
      type: 'warning',
      title: '设备告警',
      message: `${equipmentName} (${equipmentId}) 出现异常，需要检查`,
      actionUrl: `/equipment`,
    });
  }

  async notifyLowStock(menuItemId: string, menuItemName: string): Promise<Notification> {
    return this.notifyRole('supervisor', {
      type: 'warning',
      title: '库存不足',
      message: `${menuItemName} (${menuItemId}) 库存不足，请及时补货`,
      actionUrl: `/dining`,
    });
  }

  private loadFromStorage(): Notification[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored).map((n: Notification) => ({
          ...n,
          createdAt: new Date(n.createdAt),
        }));
      }
    } catch (e) {
      console.error('加载通知失败:', e);
    }
    return [];
  }

  private saveToStorage(notifications: Notification[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.error('保存通知失败:', e);
    }
  }
}

export const notificationService = new NotificationService();
