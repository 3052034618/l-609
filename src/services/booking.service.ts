import dayjs from 'dayjs';
import type {
  Booking,
  ResourceType,
  BookingStatus,
  UserViolation,
  WorkOrder,
  ScheduleChangeRequest,
  Order,
  Room,
} from '../types';
import { mockService } from '../mock/mock.service';

export const BOOKING_LOCK_DURATION = 30 * 60 * 1000;
export const KITCHEN_ORDER_TIMEOUT = 15 * 60 * 1000;
export const WORK_ORDER_TIMEOUT = 48 * 60 * 60 * 1000;
export const SCHEDULE_APPROVAL_TIMEOUT = 24 * 60 * 60 * 1000;
export const MAX_NO_SHOWS = 3;
export const FREEZE_DURATION_DAYS = 7;

export class BookingService {
  async getBookings(userId?: string, resourceType?: ResourceType): Promise<Booking[]> {
    let bookings = mockService.getBookingsList();
    if (userId) {
      bookings = bookings.filter(b => b.userId === userId);
    }
    if (resourceType) {
      bookings = bookings.filter(b => b.resourceType === resourceType);
    }
    return bookings;
  }

  async getBookingById(bookingId: string): Promise<Booking | null> {
    return mockService.getBookingById(bookingId);
  }

  async checkConflict(
    resourceType: ResourceType,
    resourceId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string,
  ): Promise<boolean> {
    return mockService.checkBookingConflict(
      resourceType,
      resourceId,
      startTime,
      endTime,
      excludeBookingId,
    );
  }

  async createBooking(
    bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'lockedUntil'>,
  ): Promise<Booking> {
    const hasConflict = await this.checkConflict(
      bookingData.resourceType,
      bookingData.resourceId,
      bookingData.startTime,
      bookingData.endTime,
    );

    if (hasConflict) {
      throw new Error('该时段已被预订，请选择其他时间');
    }

    const violation = await this.getUserViolation(bookingData.userId);
    if (violation?.isFrozen) {
      throw new Error('您的账户因违约已被冻结，请联系客服');
    }

    const booking = await mockService.createBooking({
      ...bookingData,
      status: 'pending',
    });

    return this.lockBooking(booking.id, BOOKING_LOCK_DURATION);
  }

  async lockBooking(bookingId: string, duration: number): Promise<Booking> {
    const booking = await mockService.lockBooking(bookingId, duration);
    return booking;
  }

  async confirmBooking(bookingId: string): Promise<Booking> {
    const booking = await mockService.getBookingById(bookingId);
    if (!booking) throw new Error('预订不存在');

    if (booking.lockedUntil && new Date(booking.lockedUntil) < new Date()) {
      throw new Error('预订已超时，请重新预订');
    }

    return mockService.updateBookingStatus(bookingId, 'confirmed');
  }

  async cancelBooking(bookingId: string, reason?: string): Promise<Booking> {
    const booking = await mockService.getBookingById(bookingId);
    if (!booking) throw new Error('预订不存在');

    if (booking.status === 'confirmed') {
      const startTime = new Date(booking.startTime);
      const now = new Date();
      const hoursUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilStart < 24) {
        await this.handleNoShow(booking.userId);
      }
    }

    return mockService.updateBookingStatus(bookingId, 'cancelled');
  }

  async unlockBooking(bookingId: string): Promise<Booking> {
    return mockService.unlockBooking(bookingId);
  }

  async completeBooking(bookingId: string): Promise<Booking> {
    return mockService.updateBookingStatus(bookingId, 'completed');
  }

  async handleNoShow(userId: string): Promise<UserViolation> {
    const violation = await mockService.addNoShow(userId);
    return violation;
  }

  async getUserViolation(userId: string): Promise<UserViolation | null> {
    const violations = await mockService.getUserViolations(userId);
    return violations[0] || null;
  }

  async checkUserFrozen(userId: string): Promise<{ isFrozen: boolean; frozenUntil?: Date; noShowCount: number }> {
    const violation = await this.getUserViolation(userId);
    if (!violation) {
      return { isFrozen: false, noShowCount: 0 };
    }

    if (violation.isFrozen && violation.frozenUntil && new Date(violation.frozenUntil) > new Date()) {
      return {
        isFrozen: true,
        frozenUntil: new Date(violation.frozenUntil),
        noShowCount: violation.noShowCount,
      };
    }

    return {
      isFrozen: false,
      noShowCount: violation.noShowCount,
    };
  }

  async getLockedBookings(): Promise<Booking[]> {
    const bookings = mockService.getBookingsList();
    return bookings.filter(
      b => b.status === 'locked' && b.lockedUntil && new Date(b.lockedUntil) > new Date(),
    );
  }

  async getExpiredLockedBookings(): Promise<Booking[]> {
    const bookings = mockService.getBookingsList();
    const now = new Date();
    return bookings.filter(
      b => b.status === 'locked' && b.lockedUntil && new Date(b.lockedUntil) <= now,
    );
  }

  async getMeetingRooms() {
    return mockService.getMeetingRooms();
  }

  async getWellnessFacilities() {
    return mockService.getWellnessFacilities();
  }

  async getAvailableTimeSlots(facilityId: string, date: Date) {
    return mockService.getAvailableTimeSlots(facilityId, date);
  }

  async updateBooking(bookingId: string, updates: Partial<Booking>): Promise<Booking> {
    const booking = await mockService.getBookingById(bookingId);
    if (!booking) throw new Error('预订不存在');

    if (updates.startTime || updates.endTime || updates.resourceId) {
      const hasConflict = await this.checkConflict(
        updates.resourceType || booking.resourceType,
        updates.resourceId || booking.resourceId,
        updates.startTime || booking.startTime,
        updates.endTime || booking.endTime,
        bookingId,
      );

      if (hasConflict) {
        throw new Error('修改后的时段与现有预订冲突');
      }
    }

    const updatedBooking = { ...booking, ...updates, updatedAt: new Date().toISOString() } as Booking;
    return mockService.updateBookingStatus(bookingId, updatedBooking.status) as Booking;
  }

  async updateBookingStatus(bookingId: string, status: BookingStatus): Promise<Booking> {
    return mockService.updateBookingStatus(bookingId, status) as Booking;
  }

  async getWorkOrders(status?: WorkOrder['status']): Promise<WorkOrder[]> {
    return mockService.getWorkOrdersList(status);
  }

  async updateWorkOrderStatus(workOrderId: string, status: WorkOrder['status']): Promise<WorkOrder> {
    return mockService.updateWorkOrderStatus(workOrderId, status) as WorkOrder;
  }

  async getScheduleRequests(status?: ScheduleChangeRequest['status']): Promise<ScheduleChangeRequest[]> {
    return mockService.getScheduleRequests(status);
  }

  async updateScheduleRequestStatus(
    requestId: string,
    status: ScheduleChangeRequest['status'],
    approvedBy?: string,
  ): Promise<ScheduleChangeRequest> {
    return mockService.updateScheduleRequestStatus(requestId, status, approvedBy);
  }

  async getExpiredWorkOrders(): Promise<WorkOrder[]> {
    const workOrders = mockService.getWorkOrdersList();
    const now = new Date();
    return workOrders.filter(wo => {
      if (wo.status === 'completed' || wo.status === 'escalated') return false;
      const createdAt = new Date(wo.createdAt);
      return now.getTime() - createdAt.getTime() >= WORK_ORDER_TIMEOUT;
    });
  }

  async getExpiredScheduleRequests(): Promise<ScheduleChangeRequest[]> {
    const requests = await mockService.getScheduleRequests();
    const now = new Date();
    return requests.filter(r => {
      if (r.status !== 'pending') return false;
      const createdAt = new Date(r.createdAt);
      return now.getTime() - createdAt.getTime() >= SCHEDULE_APPROVAL_TIMEOUT;
    });
  }

  async calculatePrice(
    resourceType: ResourceType,
    resourceId: string,
    startTime: Date,
    endTime: Date,
  ): Promise<number> {
    const durationMs = new Date(endTime).getTime() - new Date(startTime).getTime();
    const hours = Math.ceil(durationMs / (1000 * 60 * 60));
    const nights = Math.ceil(durationMs / (1000 * 60 * 60 * 24));

    if (resourceType === 'room') {
      const rooms = mockService.getRooms() as Room[];
      const room = rooms.find(r => r.id === resourceId);
      if (!room) throw new Error('房间不存在');

      const roomTypes = await mockService.getRoomTypes();
      const roomType = roomTypes.find(rt => rt.id === room.roomTypeId);
      if (!roomType) throw new Error('房型不存在');

      return roomType.basePrice * nights;
    } else if (resourceType === 'meeting') {
      const rooms = await mockService.getMeetingRooms();
      const room = rooms.find(r => r.id === resourceId);
      if (!room) throw new Error('会议室不存在');
      return room.hourlyRate * hours;
    } else if (resourceType === 'wellness') {
      const facilities = await mockService.getWellnessFacilities();
      const facility = facilities.find(f => f.id === resourceId);
      if (!facility) throw new Error('康体设施不存在');
      return facility.hourlyRate * hours;
    }

    throw new Error('不支持的资源类型');
  }

  async getBookingStatistics(userId?: string) {
    const bookings = await this.getBookings(userId);
    const now = new Date();
    const thirtyDaysAgo = dayjs().subtract(30, 'day').toDate();

    return {
      total: bookings.length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      pending: bookings.filter(b => b.status === 'pending' || b.status === 'locked').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      noShow: bookings.filter(b => b.status === 'no_show').length,
      last30Days: bookings.filter(b => new Date(b.createdAt) >= thirtyDaysAgo && new Date(b.createdAt) <= now).length,
      upcoming: bookings.filter(b => new Date(b.startTime) > now && b.status === 'confirmed').length,
    };
  }
}

export const bookingService = new BookingService();
