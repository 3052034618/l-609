import { create } from 'zustand';
import dayjs from 'dayjs';
import type {
  Booking,
  ResourceType,
  BookingStatus,
  UserViolation,
  WorkOrder,
  ScheduleChangeRequest,
  MeetingRoom,
  WellnessFacility,
  TimeSlot,
} from '../types';
import {
  bookingService,
  BOOKING_LOCK_DURATION,
  MAX_NO_SHOWS,
} from '../services/booking.service';
import { timerService } from '../services/timer.service';
import { notificationService } from '../services/notification.service';
import { recommendationService } from '../services/recommendation.service';
import { useAuthStore } from './useAuthStore';

interface BookingState {
  bookings: Booking[];
  meetingRooms: MeetingRoom[];
  wellnessFacilities: WellnessFacility[];
  availableTimeSlots: TimeSlot[];
  userViolation: UserViolation | null;
  workOrders: WorkOrder[];
  scheduleRequests: ScheduleChangeRequest[];
  selectedBooking: Booking | null;
  isLoading: boolean;
  error: string | null;
  lockCountdowns: Record<string, number>;
  countdownInterval: NodeJS.Timeout | null;
  syncInterval: NodeJS.Timeout | null;

  fetchBookings: (userId?: string, resourceType?: ResourceType) => Promise<void>;
  fetchMeetingRooms: () => Promise<void>;
  fetchWellnessFacilities: () => Promise<void>;
  fetchAvailableTimeSlots: (facilityId: string, date: Date) => Promise<void>;
  fetchUserViolation: (userId: string) => Promise<void>;
  fetchWorkOrders: () => Promise<void>;
  fetchScheduleRequests: () => Promise<void>;
  syncBookings: () => Promise<void>;
  
  createBooking: (bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'lockedUntil'>) => Promise<Booking>;
  confirmBooking: (bookingId: string) => Promise<Booking>;
  cancelBooking: (bookingId: string, reason?: string) => Promise<Booking>;
  completeBooking: (bookingId: string) => Promise<Booking>;
  
  checkConflict: (resourceType: ResourceType, resourceId: string, startTime: Date, endTime: Date, excludeBookingId?: string) => Promise<boolean>;
  checkUserFrozen: (userId: string) => Promise<{ isFrozen: boolean; frozenUntil?: Date; noShowCount: number }>;
  
  updateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<Booking>;
  selectBooking: (booking: Booking | null) => void;
  
  updateWorkOrderStatus: (workOrderId: string, status: WorkOrder['status']) => Promise<WorkOrder>;
  updateScheduleRequestStatus: (requestId: string, status: ScheduleChangeRequest['status'], approvedBy?: string) => Promise<ScheduleChangeRequest>;
  
  calculatePrice: (resourceType: ResourceType, resourceId: string, startTime: Date, endTime: Date) => Promise<number>;
  getBookingStatistics: (userId?: string) => Promise<any>;
  
  recommendRoomTypes: (checkIn: Date, checkOut: Date, preferences: { guests: number; budget?: number }) => Promise<any[]>;
  recommendWellnessSlots: (facilityId: string, date: Date, preferences?: any) => Promise<TimeSlot[]>;
  
  startLockCountdown: (bookingId: string) => void;
  stopLockCountdown: (bookingId: string) => void;
  startAllCountdowns: () => void;
  stopAllCountdowns: () => void;
  startSync: () => void;
  stopSync: () => void;
  
  clearError: () => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  meetingRooms: [],
  wellnessFacilities: [],
  availableTimeSlots: [],
  userViolation: null,
  workOrders: [],
  scheduleRequests: [],
  selectedBooking: null,
  isLoading: false,
  error: null,
  lockCountdowns: {},
  countdownInterval: null,
  syncInterval: null,

  fetchBookings: async (userId?: string, resourceType?: ResourceType) => {
    set({ isLoading: true, error: null });
    try {
      const bookings = await bookingService.getBookings(userId, resourceType);
      set({ bookings, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取预订列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchMeetingRooms: async () => {
    set({ isLoading: true, error: null });
    try {
      const rooms = await bookingService.getMeetingRooms();
      set({ meetingRooms: rooms, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取会议室列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchWellnessFacilities: async () => {
    set({ isLoading: true, error: null });
    try {
      const facilities = await bookingService.getWellnessFacilities();
      set({ wellnessFacilities: facilities, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取康体设施列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchAvailableTimeSlots: async (facilityId: string, date: Date) => {
    set({ isLoading: true, error: null });
    try {
      const slots = await bookingService.getAvailableTimeSlots(facilityId, date);
      set({ availableTimeSlots: slots, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取可用时段失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchUserViolation: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const violation = await bookingService.getUserViolation(userId);
      set({ userViolation: violation, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取用户违约记录失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchWorkOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const orders = await bookingService.getWorkOrders();
      set({ workOrders: orders, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取工单列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchScheduleRequests: async () => {
    set({ isLoading: true, error: null });
    try {
      const requests = await bookingService.getScheduleRequests();
      set({ scheduleRequests: requests, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取调班申请列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  syncBookings: async () => {
    try {
      const latestBookings = await bookingService.getBookings();
      const currentBookings = get().bookings;
      
      const hasChanges = 
        latestBookings.length !== currentBookings.length ||
        latestBookings.some(latest => {
          const current = currentBookings.find(b => b.id === latest.id);
          return !current || current.status !== latest.status || current.updatedAt !== latest.updatedAt;
        });
      
      if (hasChanges) {
        set({ bookings: latestBookings });
        
        const now = new Date();
        latestBookings.forEach(booking => {
          if (booking.status === 'locked' && booking.lockedUntil) {
            const remaining = new Date(booking.lockedUntil).getTime() - now.getTime();
            if (remaining <= 0) {
              get().stopLockCountdown(booking.id);
            } else if (!get().lockCountdowns[booking.id]) {
              set(state => ({
                lockCountdowns: {
                  ...state.lockCountdowns,
                  [booking.id]: remaining,
                },
              }));
            }
          }
        });
      }
    } catch (error) {
      console.error('同步预订状态失败:', error);
    }
  },

  createBooking: async (bookingData) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.createBooking(bookingData);
      
      timerService.startBookingLockTimer(booking.id, BOOKING_LOCK_DURATION);
      get().startLockCountdown(booking.id);
      
      set(state => ({
        bookings: [...state.bookings, booking],
        isLoading: false,
      }));

      notificationService.notify({
        type: 'info',
        title: '预订已锁定',
        message: `预订已锁定，请在30分钟内完成支付`,
        actionUrl: `/bookings/${booking.id}/confirm`,
      });

      return booking;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '创建预订失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  confirmBooking: async (bookingId: string) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.confirmBooking(bookingId);
      
      timerService.clearBookingLockTimer(bookingId);
      get().stopLockCountdown(bookingId);
      
      set(state => ({
        bookings: state.bookings.map(b => b.id === bookingId ? booking : b),
        isLoading: false,
      }));

      notificationService.notifyBookingConfirmed(bookingId, booking.resourceType);

      return booking;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '确认预订失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  cancelBooking: async (bookingId: string, reason?: string) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.cancelBooking(bookingId, reason);
      
      timerService.clearBookingLockTimer(bookingId);
      get().stopLockCountdown(bookingId);
      
      set(state => ({
        bookings: state.bookings.map(b => b.id === bookingId ? booking : b),
        isLoading: false,
      }));

      notificationService.notifyBookingCancelled(bookingId);

      return booking;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '取消预订失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  completeBooking: async (bookingId: string) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.completeBooking(bookingId);
      set(state => ({
        bookings: state.bookings.map(b => b.id === bookingId ? booking : b),
        isLoading: false,
      }));
      return booking;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '完成预订失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  checkConflict: async (resourceType, resourceId, startTime, endTime, excludeBookingId) => {
    return bookingService.checkConflict(
      resourceType,
      resourceId,
      startTime,
      endTime,
      excludeBookingId,
    );
  },

  checkUserFrozen: async (userId: string) => {
    return bookingService.checkUserFrozen(userId);
  },

  updateBookingStatus: async (bookingId: string, status: BookingStatus) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.updateBookingStatus(bookingId, status);
      set(state => ({
        bookings: state.bookings.map(b => b.id === bookingId ? booking : b),
        isLoading: false,
      }));
      return booking;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '更新预订状态失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  selectBooking: (booking: Booking | null) => {
    set({ selectedBooking: booking });
  },

  updateWorkOrderStatus: async (workOrderId: string, status: WorkOrder['status']) => {
    set({ isLoading: true, error: null });
    try {
      const workOrder = await bookingService.updateWorkOrderStatus(workOrderId, status);
      
      if (status === 'completed') {
        timerService.clearWorkOrderTimer(workOrderId);
      } else if (status === 'in_progress') {
        timerService.startWorkOrderTimer(workOrderId);
      }
      
      set(state => ({
        workOrders: state.workOrders.map(w => w.id === workOrderId ? workOrder : w),
        isLoading: false,
      }));
      return workOrder;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '更新工单状态失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateScheduleRequestStatus: async (requestId: string, status: ScheduleChangeRequest['status'], approvedBy?: string) => {
    set({ isLoading: true, error: null });
    try {
      const request = await bookingService.updateScheduleRequestStatus(requestId, status, approvedBy);
      
      if (status === 'approved' || status === 'rejected') {
        timerService.clearScheduleApprovalTimer(requestId);
      }
      
      set(state => ({
        scheduleRequests: state.scheduleRequests.map(r => r.id === requestId ? request : r),
        isLoading: false,
      }));
      return request;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '更新调班申请状态失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  calculatePrice: async (resourceType, resourceId, startTime, endTime) => {
    return bookingService.calculatePrice(resourceType, resourceId, startTime, endTime);
  },

  getBookingStatistics: async (userId?: string) => {
    return bookingService.getBookingStatistics(userId);
  },

  recommendRoomTypes: async (checkIn, checkOut, preferences) => {
    return recommendationService.recommendRoomTypes(checkIn, checkOut, preferences);
  },

  recommendWellnessSlots: async (facilityId, date, preferences) => {
    return recommendationService.recommendWellnessSlots(facilityId, date, preferences);
  },

  startLockCountdown: (bookingId: string) => {
    set(state => ({
      lockCountdowns: {
        ...state.lockCountdowns,
        [bookingId]: BOOKING_LOCK_DURATION,
      },
    }));

    if (!get().countdownInterval) {
      const interval = setInterval(() => {
        set(state => {
          const newCountdowns: Record<string, number> = {};
          const expiredIds: string[] = [];
          for (const [id, remaining] of Object.entries(state.lockCountdowns)) {
            const newRemaining = remaining - 1000;
            if (newRemaining > 0) {
              newCountdowns[id] = newRemaining;
            } else {
              expiredIds.push(id);
              delete newCountdowns[id];
            }
          }
          if (expiredIds.length > 0) {
            queueMicrotask(() => {
              get().syncBookings();
            });
          }
          return { lockCountdowns: newCountdowns };
        });
      }, 1000);
      set({ countdownInterval: interval });
    }
  },

  stopLockCountdown: (bookingId: string) => {
    set(state => {
      const newCountdowns = { ...state.lockCountdowns };
      delete newCountdowns[bookingId];
      return { lockCountdowns: newCountdowns };
    });

    if (Object.keys(get().lockCountdowns).length === 0 && get().countdownInterval) {
      clearInterval(get().countdownInterval!);
      set({ countdownInterval: null });
    }
  },

  startAllCountdowns: () => {
    const { bookings } = get();
    const now = new Date();
    
    bookings.forEach(booking => {
      if (booking.status === 'locked' && booking.lockedUntil) {
        const remaining = new Date(booking.lockedUntil).getTime() - now.getTime();
        if (remaining > 0) {
          set(state => ({
            lockCountdowns: {
              ...state.lockCountdowns,
              [booking.id]: remaining,
            },
          }));
        }
      }
    });

    if (Object.keys(get().lockCountdowns).length > 0 && !get().countdownInterval) {
      const interval = setInterval(() => {
        set(state => {
          const newCountdowns: Record<string, number> = {};
          const expiredIds: string[] = [];
          for (const [id, remaining] of Object.entries(state.lockCountdowns)) {
            const newRemaining = remaining - 1000;
            if (newRemaining > 0) {
              newCountdowns[id] = newRemaining;
            } else {
              expiredIds.push(id);
              delete newCountdowns[id];
            }
          }
          if (expiredIds.length > 0) {
            queueMicrotask(() => {
              get().syncBookings();
            });
          }
          return { lockCountdowns: newCountdowns };
        });
      }, 1000);
      set({ countdownInterval: interval });
    }
  },

  stopAllCountdowns: () => {
    if (get().countdownInterval) {
      clearInterval(get().countdownInterval!);
      set({ countdownInterval: null, lockCountdowns: {} });
    }
  },

  startSync: () => {
    if (get().syncInterval) return;
    get().syncBookings();
    const interval = setInterval(() => {
      get().syncBookings();
    }, 2000);
    set({ syncInterval: interval });
  },

  stopSync: () => {
    if (get().syncInterval) {
      clearInterval(get().syncInterval!);
      set({ syncInterval: null });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const useBookings = () => useBookingStore(state => state.bookings);
export const useSelectedBooking = () => useBookingStore(state => state.selectedBooking);
export const useMeetingRooms = () => useBookingStore(state => state.meetingRooms);
export const useWellnessFacilities = () => useBookingStore(state => state.wellnessFacilities);
export const useAvailableTimeSlots = () => useBookingStore(state => state.availableTimeSlots);
export const useUserViolation = () => useBookingStore(state => state.userViolation);
export const useBookingLoading = () => useBookingStore(state => state.isLoading);
export const useBookingError = () => useBookingStore(state => state.error);
export const useLockCountdown = (bookingId: string) => 
  useBookingStore(state => state.lockCountdowns[bookingId] || 0);

export const getFormattedCountdown = (ms: number): string => {
  if (ms <= 0) return '00:00';
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
