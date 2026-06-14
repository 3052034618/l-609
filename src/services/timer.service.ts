import dayjs from 'dayjs';
import type { TimerType, ActiveTimer } from '../types';
import {
  BOOKING_LOCK_DURATION,
  KITCHEN_ORDER_TIMEOUT,
  WORK_ORDER_TIMEOUT,
  SCHEDULE_APPROVAL_TIMEOUT,
  bookingService,
} from './booking.service';
import { mockService } from '../mock/mock.service';

interface TimerCallbacks {
  onBookingLockExpired?: (bookingId: string) => void;
  onKitchenOrderTimeout?: (orderId: string) => void;
  onWorkOrderTimeout?: (workOrderId: string) => void;
  onScheduleApprovalTimeout?: (scheduleId: string) => void;
}

export class TimerService {
  private activeTimers: Map<string, ActiveTimer> = new Map();
  private checkInterval: NodeJS.Timeout | null = null;
  private callbacks: TimerCallbacks = {};
  private isRunning = false;

  constructor() {
    this.startGlobalCheck();
  }

  setCallbacks(callbacks: TimerCallbacks): void {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  private startGlobalCheck(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.checkInterval = setInterval(() => {
      this.checkAllTimers();
    }, 1000);
  }

  stopGlobalCheck(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
  }

  private async checkAllTimers(): Promise<void> {
    const now = new Date();
    
    for (const [timerId, timer] of this.activeTimers) {
      const elapsed = now.getTime() - timer.startTime.getTime();
      
      if (elapsed >= timer.duration) {
        try {
          timer.callback();
        } catch (error) {
          console.error(`Timer ${timerId} callback error:`, error);
        }
        this.activeTimers.delete(timerId);
      }
    }

    await this.checkExpiredBookings();
    await this.checkExpiredKitchenOrders();
    await this.checkExpiredWorkOrders();
    await this.checkExpiredScheduleRequests();
  }

  startBookingLockTimer(bookingId: string, duration: number = BOOKING_LOCK_DURATION): void {
    const timerId = `booking_lock_${bookingId}`;
    
    this.clearTimer(timerId);
    
    const timer: ActiveTimer = {
      id: timerId,
      type: 'booking_lock',
      targetId: bookingId,
      startTime: new Date(),
      duration,
      callback: () => this.handleBookingLockExpired(bookingId),
    };
    
    this.activeTimers.set(timerId, timer);
  }

  private async handleBookingLockExpired(bookingId: string): Promise<void> {
    console.log(`预订锁定超时: ${bookingId}`);
    
    try {
      await bookingService.unlockBooking(bookingId);
      
      if (this.callbacks.onBookingLockExpired) {
        this.callbacks.onBookingLockExpired(bookingId);
      }
    } catch (error) {
      console.error(`解除预订锁定失败 ${bookingId}:`, error);
    }
  }

  startKitchenOrderTimer(orderId: string, duration: number = KITCHEN_ORDER_TIMEOUT): void {
    const timerId = `kitchen_order_${orderId}`;
    
    this.clearTimer(timerId);
    
    const timer: ActiveTimer = {
      id: timerId,
      type: 'kitchen_order',
      targetId: orderId,
      startTime: new Date(),
      duration,
      callback: () => this.handleKitchenOrderTimeout(orderId),
    };
    
    this.activeTimers.set(timerId, timer);
  }

  private async handleKitchenOrderTimeout(orderId: string): Promise<void> {
    console.log(`厨房订单超时: ${orderId}`);
    
    try {
      const order = await mockService.updateOrderStatus(orderId, 'escalated');
      
      if (this.callbacks.onKitchenOrderTimeout) {
        this.callbacks.onKitchenOrderTimeout(orderId);
      }
    } catch (error) {
      console.error(`厨房订单升级失败 ${orderId}:`, error);
    }
  }

  startWorkOrderTimer(workOrderId: string, duration: number = WORK_ORDER_TIMEOUT): void {
    const timerId = `work_order_${workOrderId}`;
    
    this.clearTimer(timerId);
    
    const timer: ActiveTimer = {
      id: timerId,
      type: 'work_order',
      targetId: workOrderId,
      startTime: new Date(),
      duration,
      callback: () => this.handleWorkOrderTimeout(workOrderId),
    };
    
    this.activeTimers.set(timerId, timer);
  }

  private async handleWorkOrderTimeout(workOrderId: string): Promise<void> {
    console.log(`设备工单超时: ${workOrderId}`);
    
    try {
      const workOrder = await mockService.updateWorkOrderStatus(workOrderId, 'escalated');
      
      if (this.callbacks.onWorkOrderTimeout) {
        this.callbacks.onWorkOrderTimeout(workOrderId);
      }
    } catch (error) {
      console.error(`设备工单升级失败 ${workOrderId}:`, error);
    }
  }

  startScheduleApprovalTimer(scheduleId: string, duration: number = SCHEDULE_APPROVAL_TIMEOUT): void {
    const timerId = `schedule_approval_${scheduleId}`;
    
    this.clearTimer(timerId);
    
    const timer: ActiveTimer = {
      id: timerId,
      type: 'schedule_approval',
      targetId: scheduleId,
      startTime: new Date(),
      duration,
      callback: () => this.handleScheduleApprovalTimeout(scheduleId),
    };
    
    this.activeTimers.set(timerId, timer);
  }

  private async handleScheduleApprovalTimeout(scheduleId: string): Promise<void> {
    console.log(`调班审批超时，自动生效: ${scheduleId}`);
    
    try {
      const request = await mockService.updateScheduleRequestStatus(scheduleId, 'approved');
      
      if (this.callbacks.onScheduleApprovalTimeout) {
        this.callbacks.onScheduleApprovalTimeout(scheduleId);
      }
    } catch (error) {
      console.error(`调班审批自动生效失败 ${scheduleId}:`, error);
    }
  }

  clearTimer(timerId: string): void {
    if (this.activeTimers.has(timerId)) {
      this.activeTimers.delete(timerId);
    }
  }

  clearBookingLockTimer(bookingId: string): void {
    this.clearTimer(`booking_lock_${bookingId}`);
  }

  clearKitchenOrderTimer(orderId: string): void {
    this.clearTimer(`kitchen_order_${orderId}`);
  }

  clearWorkOrderTimer(workOrderId: string): void {
    this.clearTimer(`work_order_${workOrderId}`);
  }

  clearScheduleApprovalTimer(scheduleId: string): void {
    this.clearTimer(`schedule_approval_${scheduleId}`);
  }

  getTimerRemaining(timerId: string): number {
    const timer = this.activeTimers.get(timerId);
    if (!timer) return 0;
    
    const elapsed = new Date().getTime() - timer.startTime.getTime();
    const remaining = timer.duration - elapsed;
    
    return Math.max(0, remaining);
  }

  getBookingLockRemaining(bookingId: string): number {
    return this.getTimerRemaining(`booking_lock_${bookingId}`);
  }

  getKitchenOrderRemaining(orderId: string): number {
    return this.getTimerRemaining(`kitchen_order_${orderId}`);
  }

  getWorkOrderRemaining(workOrderId: string): number {
    return this.getTimerRemaining(`work_order_${workOrderId}`);
  }

  getScheduleApprovalRemaining(scheduleId: string): number {
    return this.getTimerRemaining(`schedule_approval_${scheduleId}`);
  }

  formatRemainingTime(ms: number): string {
    if (ms <= 0) return '00:00';
    
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  private async checkExpiredBookings(): Promise<void> {
    try {
      const expiredBookings = await bookingService.getExpiredLockedBookings();
      
      for (const booking of expiredBookings) {
        const timerId = `booking_lock_${booking.id}`;
        if (!this.activeTimers.has(timerId)) {
          await this.handleBookingLockExpired(booking.id);
        }
      }
    } catch (error) {
      console.error('检查过期预订失败:', error);
    }
  }

  private async checkExpiredKitchenOrders(): Promise<void> {
    try {
      const orders = await mockService.getOrders();
      const now = new Date();
      
      for (const order of orders) {
        if (order.status === 'pending' || order.status === 'preparing') {
          const createdAt = new Date(order.createdAt);
          const elapsed = now.getTime() - createdAt.getTime();
          
          if (elapsed >= KITCHEN_ORDER_TIMEOUT) {
            const timerId = `kitchen_order_${order.id}`;
            if (!this.activeTimers.has(timerId) && (order.status as string) !== 'escalated') {
              await this.handleKitchenOrderTimeout(order.id);
            }
          }
        }
      }
    } catch (error) {
      console.error('检查过期厨房订单失败:', error);
    }
  }

  private async checkExpiredWorkOrders(): Promise<void> {
    try {
      const expiredWorkOrders = await bookingService.getExpiredWorkOrders();
      
      for (const workOrder of expiredWorkOrders) {
        const timerId = `work_order_${workOrder.id}`;
        if (!this.activeTimers.has(timerId) && workOrder.status !== 'escalated') {
          await this.handleWorkOrderTimeout(workOrder.id);
        }
      }
    } catch (error) {
      console.error('检查过期设备工单失败:', error);
    }
  }

  private async checkExpiredScheduleRequests(): Promise<void> {
    try {
      const expiredRequests = await bookingService.getExpiredScheduleRequests();
      
      for (const request of expiredRequests) {
        const timerId = `schedule_approval_${request.id}`;
        if (!this.activeTimers.has(timerId) && request.status === 'pending') {
          await this.handleScheduleApprovalTimeout(request.id);
        }
      }
    } catch (error) {
      console.error('检查过期调班申请失败:', error);
    }
  }

  getAllActiveTimers(): ActiveTimer[] {
    return Array.from(this.activeTimers.values());
  }

  getActiveTimersByType(type: TimerType): ActiveTimer[] {
    return this.getAllActiveTimers().filter(t => t.type === type);
  }

  getTimerCountByType(): Record<TimerType, number> {
    const counts: Record<TimerType, number> = {
      booking_lock: 0,
      kitchen_order: 0,
      work_order: 0,
      schedule_approval: 0,
    };
    
    for (const timer of this.activeTimers.values()) {
      counts[timer.type]++;
    }
    
    return counts;
  }

  initializeAllTimers(): void {
    this.initializeBookingLockTimers();
    this.initializeKitchenOrderTimers();
    this.initializeWorkOrderTimers();
    this.initializeScheduleApprovalTimers();
  }

  private async initializeBookingLockTimers(): Promise<void> {
    try {
      const lockedBookings = await bookingService.getLockedBookings();
      
      for (const booking of lockedBookings) {
        if (booking.lockedUntil) {
          const remaining = new Date(booking.lockedUntil).getTime() - new Date().getTime();
          if (remaining > 0) {
            this.startBookingLockTimer(booking.id, remaining);
          }
        }
      }
    } catch (error) {
      console.error('初始化预订锁定定时器失败:', error);
    }
  }

  private async initializeKitchenOrderTimers(): Promise<void> {
    try {
      const orders = await mockService.getOrders();
      const now = new Date();
      
      for (const order of orders) {
        if (order.status === 'pending' || order.status === 'preparing') {
          const createdAt = new Date(order.createdAt);
          const elapsed = now.getTime() - createdAt.getTime();
          const remaining = KITCHEN_ORDER_TIMEOUT - elapsed;
          
          if (remaining > 0) {
            this.startKitchenOrderTimer(order.id, remaining);
          }
        }
      }
    } catch (error) {
      console.error('初始化厨房订单定时器失败:', error);
    }
  }

  private async initializeWorkOrderTimers(): Promise<void> {
    try {
      const workOrders = await bookingService.getWorkOrders();
      const now = new Date();
      
      for (const workOrder of workOrders) {
        if (workOrder.status === 'pending' || workOrder.status === 'in_progress') {
          const createdAt = new Date(workOrder.createdAt);
          const elapsed = now.getTime() - createdAt.getTime();
          const remaining = WORK_ORDER_TIMEOUT - elapsed;
          
          if (remaining > 0) {
            this.startWorkOrderTimer(workOrder.id, remaining);
          }
        }
      }
    } catch (error) {
      console.error('初始化设备工单定时器失败:', error);
    }
  }

  private async initializeScheduleApprovalTimers(): Promise<void> {
    try {
      const requests = await bookingService.getScheduleRequests('pending');
      const now = new Date();
      
      for (const request of requests) {
        const createdAt = new Date(request.createdAt);
        const elapsed = now.getTime() - createdAt.getTime();
        const remaining = SCHEDULE_APPROVAL_TIMEOUT - elapsed;
        
        if (remaining > 0) {
          this.startScheduleApprovalTimer(request.id, remaining);
        }
      }
    } catch (error) {
      console.error('初始化调班审批定时器失败:', error);
    }
  }

  clearAllTimers(): void {
    this.activeTimers.clear();
  }
}

export const timerService = new TimerService();
