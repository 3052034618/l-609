import type {
  User, RoomType, Room, Booking, MenuItem, MenuCategory, Order,
  MeetingRoom, MeetingBooking, WellnessFacility, WellnessBooking,
  Staff, Schedule, Equipment, EquipmentCategory, WorkOrder,
  EnergyRecord, DashboardData, RecommendationResult, PageResult,
  BookingStatus, OrderStatus, WorkOrderStatus, UserRole,
  ResourceType, UserViolation, ScheduleChangeRequest,
  KPIData, TrendData, RealtimeStatus, MonthlyReportData,
  RoomTypeRecommendation, TimeSlot, LoginCredentials, RoomStatus
} from '../types';

import { mockUsers } from './data/users';
import { mockRoomTypes, mockRooms } from './data/rooms';
import { mockBookings } from './data/bookings';
import { mockMenuCategories, mockMenuItems, mockOrders } from './data/dining';
import { mockMeetingRooms, mockMeetingBookings } from './data/meetings';
import { mockWellnessFacilities, mockWellnessBookings } from './data/wellness';
import { mockStaff, mockSchedules } from './data/staff';
import { mockEquipmentCategories, mockEquipment, mockWorkOrders } from './data/equipment';
import { mockEnergyRecords, getEnergySummary } from './data/energy';
import { getDashboardData } from './data/dashboard';

interface StorageData {
  users: User[];
  roomTypes: RoomType[];
  rooms: Room[];
  bookings: Booking[];
  menuCategories: MenuCategory[];
  menuItems: MenuItem[];
  orders: Order[];
  meetingRooms: MeetingRoom[];
  meetingBookings: MeetingBooking[];
  wellnessFacilities: WellnessFacility[];
  wellnessBookings: WellnessBooking[];
  staff: Staff[];
  schedules: Schedule[];
  equipmentCategories: EquipmentCategory[];
  equipment: Equipment[];
  workOrders: WorkOrder[];
  energyRecords: EnergyRecord[];
  userViolations: UserViolation[];
  scheduleChangeRequests: ScheduleChangeRequest[];
  initialized: boolean;
}

const STORAGE_KEY = 'hotel_management_data';

class MockService {
  private data: StorageData;
  private initialized: boolean = false;

  constructor() {
    this.data = this.loadFromStorage();
    if (!this.data.initialized) {
      this.initializeData();
    }
  }

  private loadFromStorage(): StorageData {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          return JSON.parse(stored);
        }
      }
    } catch (e) {
      console.warn('localStorage not available, using memory storage');
    }
    return this.getDefaultData();
  }

  private saveToStorage(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      }
    } catch (e) {
      console.warn('Failed to save to localStorage');
    }
  }

  private getDefaultData(): StorageData {
    return {
      users: [],
      roomTypes: [],
      rooms: [],
      bookings: [],
      menuCategories: [],
      menuItems: [],
      orders: [],
      meetingRooms: [],
      meetingBookings: [],
      wellnessFacilities: [],
      wellnessBookings: [],
      staff: [],
      schedules: [],
      equipmentCategories: [],
      equipment: [],
      workOrders: [],
      energyRecords: [],
      userViolations: [],
      scheduleChangeRequests: [],
      initialized: false
    };
  }

  initializeData(): void {
    this.data = {
      users: [...mockUsers],
      roomTypes: [...mockRoomTypes],
      rooms: [...mockRooms],
      bookings: [...mockBookings],
      menuCategories: [...mockMenuCategories],
      menuItems: [...mockMenuItems],
      orders: [...mockOrders],
      meetingRooms: [...mockMeetingRooms],
      meetingBookings: [...mockMeetingBookings],
      wellnessFacilities: [...mockWellnessFacilities],
      wellnessBookings: [...mockWellnessBookings],
      staff: [...mockStaff],
      schedules: [...mockSchedules],
      equipmentCategories: [...mockEquipmentCategories],
      equipment: [...mockEquipment],
      workOrders: [...mockWorkOrders],
      energyRecords: [...mockEnergyRecords],
      userViolations: this.generateUserViolations(),
      scheduleChangeRequests: this.generateScheduleChangeRequests(),
      initialized: true
    };
    this.saveToStorage();
    this.initialized = true;
  }

  private generateUserViolations(): UserViolation[] {
    const now = new Date().toISOString();
    return [
      {
        id: 'violation-001',
        userId: 'user-005',
        noShowCount: 2,
        cancellationCount: 5,
        isFrozen: false,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'violation-002',
        userId: 'user-008',
        noShowCount: 3,
        cancellationCount: 8,
        isFrozen: true,
        frozenUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: now,
        updatedAt: now
      }
    ];
  }

  private generateScheduleChangeRequests(): ScheduleChangeRequest[] {
    const now = new Date().toISOString();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const dayAfter = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    return [
      {
        id: 'sched-req-001',
        staffId: 'staff-003',
        staffName: '王小明',
        originalScheduleId: 'sched-003',
        targetDate: tomorrow,
        targetShiftType: 'afternoon',
        reason: '家中有事，需要调班',
        status: 'pending',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'sched-req-002',
        staffId: 'staff-007',
        staffName: '陈小红',
        originalScheduleId: 'sched-007',
        targetDate: dayAfter,
        targetShiftType: 'morning',
        reason: '需要参加培训课程',
        status: 'approved',
        approvedBy: 'staff-001',
        approvedAt: now,
        createdAt: now,
        updatedAt: now
      }
    ];
  }

  resetData(): void {
    this.data = this.getDefaultData();
    this.initializeData();
  }

  private generateId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private paginate<T>(items: T[], page: number, pageSize: number): PageResult<T> {
    const total = items.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return {
      items: items.slice(start, end),
      total,
      page,
      pageSize,
      totalPages
    };
  }

  async login(username: string, password: string, role?: UserRole): Promise<User> {
    let user = this.data.users.find(u => u.username === username);
    
    if (!user) {
      user = this.data.users.find(u => u.email === username);
    }
    
    if (!user) {
      throw new Error('用户名或密码错误');
    }
    
    if (role && user.role !== role) {
      throw new Error('权限不匹配');
    }
    
    if (password !== '123456') {
      throw new Error('用户名或密码错误');
    }
    
    return user;
  }

  async getCurrentUser(userId: string): Promise<User | undefined> {
    return this.data.users.find(u => u.id === userId);
  }

  getUsers(role?: string): User[];
  getUsers(role?: string, page?: number, pageSize?: number): PageResult<User>;
  getUsers(role?: string, page?: number, pageSize?: number): PageResult<User> | User[] {
    let users = this.data.users;
    if (role) {
      users = users.filter(u => u.role === role);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(users, page, pageSize);
    }
    return users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'name'>): User {
    const now = new Date().toISOString();
    const newUser: User = {
      ...user,
      name: `${user.firstName}${user.lastName}`,
      id: this.generateId('user'),
      createdAt: now,
      updatedAt: now
    };
    this.data.users.push(newUser);
    this.saveToStorage();
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const index = this.data.users.findIndex(u => u.id === id);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    const updated = { ...this.data.users[index], ...updates, updatedAt: now };
    if (updates.firstName || updates.lastName) {
      updated.name = `${updated.firstName}${updated.lastName}`;
    }
    this.data.users[index] = updated;
    this.saveToStorage();
    return this.data.users[index];
  }

  deleteUser(id: string): boolean {
    const index = this.data.users.findIndex(u => u.id === id);
    if (index === -1) return false;
    this.data.users.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  async checkBookingConflict(
    resourceType: ResourceType,
    resourceId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string
  ): Promise<boolean> {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    if (resourceType === 'room') {
      const roomBookings = this.data.bookings.filter(b => 
        b.resourceType === 'room' && 
        b.resourceId === resourceId && 
        b.id !== excludeBookingId &&
        b.status !== 'cancelled' &&
        b.status !== 'no_show'
      );
      
      return roomBookings.some(b => {
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        return (start < bEnd && end > bStart);
      });
    } else if (resourceType === 'meeting') {
      const meetingBookings = this.data.meetingBookings.filter(b => 
        b.meetingRoomId === resourceId && 
        b.id !== excludeBookingId &&
        b.status !== 'cancelled'
      );
      
      return meetingBookings.some(b => {
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        return (start < bEnd && end > bStart);
      });
    } else if (resourceType === 'wellness') {
      const wellnessBookings = this.data.wellnessBookings.filter(b => 
        b.facilityId === resourceId && 
        b.id !== excludeBookingId &&
        b.status !== 'cancelled'
      );
      
      return wellnessBookings.some(b => {
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        return (start < bEnd && end > bStart);
      });
    }

    return false;
  }

  async lockBooking(bookingId: string, duration: number): Promise<Booking> {
    const index = this.data.bookings.findIndex(b => b.id === bookingId);
    if (index === -1) throw new Error('预订不存在');
    
    const now = new Date();
    const lockedUntil = new Date(now.getTime() + duration).toISOString();
    
    this.data.bookings[index].status = 'locked';
    this.data.bookings[index].lockedUntil = lockedUntil;
    this.data.bookings[index].updatedAt = now.toISOString();
    
    this.saveToStorage();
    return this.data.bookings[index];
  }

  async unlockBooking(bookingId: string): Promise<Booking> {
    const index = this.data.bookings.findIndex(b => b.id === bookingId);
    if (index === -1) throw new Error('预订不存在');
    
    const now = new Date().toISOString();
    this.data.bookings[index].status = 'cancelled';
    this.data.bookings[index].lockedUntil = undefined;
    this.data.bookings[index].updatedAt = now;
    this.data.bookings[index].cancelledAt = now;
    
    this.saveToStorage();
    return this.data.bookings[index];
  }

  async addNoShow(userId: string): Promise<UserViolation> {
    const now = new Date().toISOString();
    let violation = this.data.userViolations.find(v => v.userId === userId);
    
    if (!violation) {
      violation = {
        id: this.generateId('violation'),
        userId,
        noShowCount: 1,
        cancellationCount: 0,
        isFrozen: false,
        createdAt: now,
        updatedAt: now
      };
      this.data.userViolations.push(violation);
    } else {
      violation.noShowCount += 1;
      violation.updatedAt = now;
      
      if (violation.noShowCount >= 3) {
        violation.isFrozen = true;
        violation.frozenUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      }
    }
    
    this.saveToStorage();
    return violation;
  }

  async getUserViolations(userId: string): Promise<UserViolation[]> {
    return this.data.userViolations.filter(v => v.userId === userId);
  }

  async getAvailableTimeSlots(facilityId: string, date: Date): Promise<TimeSlot[]> {
    const facility = this.data.wellnessFacilities.find(f => f.id === facilityId);
    if (!facility) return [];

    const dateStr = new Date(date).toISOString().split('T')[0];
    const existingBookings = this.data.wellnessBookings.filter(
      b => b.facilityId === facilityId && b.startTime.startsWith(dateStr) && b.status !== 'cancelled'
    );

    const slots: TimeSlot[] = [];
    const openingHour = parseInt(facility.openingTime.split(':')[0]);
    const closingHour = parseInt(facility.closingTime.split(':')[0]);

    for (let hour = openingHour; hour < closingHour; hour++) {
      const startTime = `${String(hour).padStart(2, '0')}:00`;
      const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
      
      const bookedCount = existingBookings.filter(b => {
        const bStart = new Date(b.startTime).getHours();
        const bEnd = new Date(b.endTime).getHours();
        return hour >= bStart && hour < bEnd;
      }).reduce((sum, b) => sum + b.attendeeCount, 0);
      
      const currentCapacity = facility.capacity - bookedCount;
      const price = facility.hourlyRate;

      slots.push({
        startTime,
        endTime,
        maxCapacity: facility.capacity,
        currentCapacity,
        price
      });
    }

    return slots;
  }

  async getScheduleRequests(status?: ScheduleChangeRequest['status']): Promise<ScheduleChangeRequest[]> {
    let requests = [...this.data.scheduleChangeRequests];
    if (status) {
      requests = requests.filter(r => r.status === status);
    }
    return requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateScheduleRequestStatus(
    requestId: string,
    status: ScheduleChangeRequest['status'],
    approvedBy?: string
  ): Promise<ScheduleChangeRequest> {
    const index = this.data.scheduleChangeRequests.findIndex(r => r.id === requestId);
    if (index === -1) throw new Error('调班申请不存在');
    
    const now = new Date().toISOString();
    this.data.scheduleChangeRequests[index].status = status;
    this.data.scheduleChangeRequests[index].updatedAt = now;
    
    if (status === 'approved' && approvedBy) {
      this.data.scheduleChangeRequests[index].approvedBy = approvedBy;
      this.data.scheduleChangeRequests[index].approvedAt = now;
    }
    
    this.saveToStorage();
    return this.data.scheduleChangeRequests[index];
  }

  async getKPIData(): Promise<KPIData> {
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = this.data.bookings.filter(b => b.createdAt.startsWith(today));
    const checkedInBookings = this.data.bookings.filter(b => b.status === 'checked-in');
    
    const totalRevenue = this.data.bookings
      .filter(b => b.status !== 'cancelled' && b.status !== 'no_show')
      .reduce((sum, b) => sum + b.totalPrice, 0);
    
    const totalBookings = this.data.bookings.filter(b => b.status !== 'cancelled').length;
    
    const occupiedRooms = this.data.rooms.filter(r => r.status === 'occupied').length;
    const totalRooms = this.data.rooms.length;
    const averageOccupancy = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    
    const paidBookings = this.data.bookings.filter(b => b.paidAmount > 0 && b.nights > 0);
    const totalRoomRevenue = paidBookings.reduce((sum, b) => sum + b.paidAmount, 0);
    const totalNights = paidBookings.reduce((sum, b) => sum + b.nights, 0);
    const averageDailyRate = totalNights > 0 ? Math.round(totalRoomRevenue / totalNights) : 0;
    
    const activeGuests = checkedInBookings.reduce((sum, b) => sum + b.adults + b.children, 0);
    
    const todayCheckIns = this.data.bookings.filter(b => 
      b.checkInDate === today && (b.status === 'checked-in' || b.status === 'confirmed')
    ).length;
    
    const todayCheckOuts = this.data.bookings.filter(b => 
      b.checkOutDate === today && b.status === 'checked-out'
    ).length;

    return {
      totalRevenue,
      totalBookings,
      averageOccupancy,
      averageDailyRate,
      customerSatisfaction: 4.6,
      activeGuests,
      todayCheckIns,
      todayCheckOuts
    };
  }

  async getTrendData(days: number = 30): Promise<TrendData> {
    const occupancyRate: { date: string; value: number }[] = [];
    const revenue: { date: string; value: number }[] = [];
    const energyConsumption: { date: string; value: number }[] = [];
    const turnoverRate: { date: string; value: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayBookings = this.data.bookings.filter(b => b.createdAt.startsWith(dateStr));
      const dayRevenue = dayBookings.reduce((sum, b) => sum + b.totalPrice, 0);
      
      const occupiedRooms = Math.floor(Math.random() * 30) + 50;
      const energy = Math.floor(Math.random() * 500) + 1000;
      const turnover = Math.floor(Math.random() * 20) + 60;

      occupancyRate.push({ date: dateStr, value: occupiedRooms });
      revenue.push({ date: dateStr, value: dayRevenue || Math.floor(Math.random() * 50000) + 20000 });
      energyConsumption.push({ date: dateStr, value: energy });
      turnoverRate.push({ date: dateStr, value: turnover });
    }

    return {
      occupancyRate,
      revenue,
      energyConsumption,
      turnoverRate
    };
  }

  async getRealtimeStatus(): Promise<RealtimeStatus> {
    const occupiedRooms = this.data.rooms.filter(r => r.status === 'occupied').length;
    const availableRooms = this.data.rooms.filter(r => r.status === 'available').length;
    const activeOrders = this.data.orders.filter(o => 
      o.status === 'pending' || o.status === 'preparing' || o.status === 'ready'
    ).length;
    const pendingWorkOrders = this.data.workOrders.filter(w => 
      w.status === 'open' || w.status === 'assigned' || w.status === 'in-progress'
    ).length;
    
    const today = new Date().toISOString().split('T')[0];
    const staffOnDuty = this.data.schedules.filter(s => 
      s.date === today && s.shiftType !== 'off' && !s.isLeave
    ).length;

    return {
      occupiedRooms,
      availableRooms,
      activeOrders,
      pendingWorkOrders,
      staffOnDuty,
      lastUpdated: new Date().toISOString()
    };
  }

  async getMonthlyReport(month: string): Promise<MonthlyReportData> {
    const roomTypes = this.data.roomTypes;
    
    const topPerformingRoomTypes = roomTypes.map(rt => ({
      name: rt.name,
      revenue: Math.floor(rt.occupancyRate * rt.basePrice * 30 * (rt.totalRooms * 0.7)),
      occupancy: rt.occupancyRate
    })).sort((a, b) => b.revenue - a.revenue);

    return {
      period: month,
      totalRevenue: Math.floor(Math.random() * 5000000) + 3000000,
      averageOccupancyRate: Math.floor(Math.random() * 20) + 65,
      totalBookings: Math.floor(Math.random() * 200) + 300,
      cancellationRate: Math.floor(Math.random() * 10) + 5,
      averageDailyRate: Math.floor(Math.random() * 300) + 800,
      revenuePerAvailableRoom: Math.floor(Math.random() * 500) + 600,
      customerSatisfaction: 4.5 + Math.random() * 0.5,
      energyCost: Math.floor(Math.random() * 50000) + 80000,
      laborCost: Math.floor(Math.random() * 100000) + 200000,
      maintenanceCost: Math.floor(Math.random() * 20000) + 30000,
      topPerformingRoomTypes
    };
  }

  getRoomTypes(): RoomType[] {
    return this.data.roomTypes;
  }

  getRoomTypeById(id: string): RoomType | undefined {
    return this.data.roomTypes.find(rt => rt.id === id);
  }

  getRooms(status?: string, roomTypeId?: string): Room[];
  getRooms(status?: string, roomTypeId?: string, page?: number, pageSize?: number): PageResult<Room>;
  getRooms(status?: string, roomTypeId?: string, page?: number, pageSize?: number): PageResult<Room> | Room[] {
    let rooms = this.data.rooms;
    if (status) {
      rooms = rooms.filter(r => r.status === status);
    }
    if (roomTypeId) {
      rooms = rooms.filter(r => r.roomTypeId === roomTypeId);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(rooms, page, pageSize);
    }
    return rooms;
  }

  getRoomById(id: string): Room | undefined {
    return this.data.rooms.find(r => r.id === id);
  }

  createRoom(room: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>): Room {
    const now = new Date().toISOString();
    const newRoom: Room = {
      ...room,
      id: this.generateId('room'),
      createdAt: now,
      updatedAt: now
    };
    this.data.rooms.push(newRoom);
    this.saveToStorage();
    return newRoom;
  }

  updateRoom(id: string, updates: Partial<Room>): Room | undefined {
    const index = this.data.rooms.findIndex(r => r.id === id);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    this.data.rooms[index] = { ...this.data.rooms[index], ...updates, updatedAt: now };
    this.saveToStorage();
    return this.data.rooms[index];
  }

  deleteRoom(id: string): boolean {
    const index = this.data.rooms.findIndex(r => r.id === id);
    if (index === -1) return false;
    this.data.rooms.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  getBookings(status?: string, userId?: string): Booking[];
  getBookings(status?: string, userId?: string, page?: number, pageSize?: number): PageResult<Booking>;
  getBookings(status?: string, userId?: string, page?: number, pageSize?: number): PageResult<Booking> | Booking[] {
    let bookings = this.data.bookings;
    if (status) {
      bookings = bookings.filter(b => b.status === status);
    }
    if (userId) {
      bookings = bookings.filter(b => b.userId === userId);
    }
    const sortedBookings = bookings.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(sortedBookings, page, pageSize);
    }
    return sortedBookings;
  }

  getBookingById(id: string): Booking | undefined {
    return this.data.bookings.find(b => b.id === id);
  }

  createBooking(booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Booking {
    const now = new Date().toISOString();
    const newBooking: Booking = {
      ...booking,
      id: this.generateId('booking'),
      createdAt: now,
      updatedAt: now
    };
    this.data.bookings.push(newBooking);
    this.saveToStorage();
    return newBooking;
  }

  updateBooking(id: string, updates: Partial<Booking>): Booking | undefined {
    const index = this.data.bookings.findIndex(b => b.id === id);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    this.data.bookings[index] = { ...this.data.bookings[index], ...updates, updatedAt: now };
    this.saveToStorage();
    return this.data.bookings[index];
  }

  updateBookingStatus(id: string, status: BookingStatus): Booking | undefined {
    const booking = this.updateBooking(id, { status });
    if (booking) {
      if (status === 'cancelled') {
        booking.cancelledAt = new Date().toISOString();
      } else if (status === 'checked-in') {
        booking.checkedInAt = new Date().toISOString();
      } else if (status === 'checked-out') {
        booking.checkedOutAt = new Date().toISOString();
      }
      this.saveToStorage();
    }
    return booking;
  }

  getBookingsList(status?: string, userId?: string): Booking[] {
    let bookings = this.data.bookings;
    if (status) {
      bookings = bookings.filter(b => b.status === status);
    }
    if (userId) {
      bookings = bookings.filter(b => b.userId === userId);
    }
    return bookings;
  }

  cancelBooking(id: string): Booking | undefined {
    return this.updateBooking(id, { 
      status: 'cancelled', 
      cancelledAt: new Date().toISOString() 
    });
  }

  getMenuCategories(): MenuCategory[] {
    return this.data.menuCategories;
  }

  getMenuItems(categoryId?: string): MenuItem[];
  getMenuItems(categoryId?: string, page?: number, pageSize?: number): PageResult<MenuItem>;
  getMenuItems(categoryId?: string, page?: number, pageSize?: number): PageResult<MenuItem> | MenuItem[] {
    let items = this.data.menuItems;
    if (categoryId) {
      items = items.filter(m => m.categoryId === categoryId);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(items, page, pageSize);
    }
    return items;
  }

  getMenuItemById(id: string): MenuItem | undefined {
    return this.data.menuItems.find(m => m.id === id);
  }

  getOrders(status?: string, type?: string): Order[];
  getOrders(status?: string, type?: string, page?: number, pageSize?: number): PageResult<Order>;
  getOrders(status?: string, type?: string, page?: number, pageSize?: number): PageResult<Order> | Order[] {
    let orders = this.data.orders;
    if (status) {
      orders = orders.filter(o => o.status === status);
    }
    if (type) {
      orders = orders.filter(o => o.type === type);
    }
    const sortedOrders = orders.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(sortedOrders, page, pageSize);
    }
    return sortedOrders;
  }

  getOrderById(id: string): Order | undefined {
    return this.data.orders.find(o => o.id === id);
  }

  createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Order {
    const now = new Date().toISOString();
    const newOrder: Order = {
      ...order,
      id: this.generateId('order'),
      createdAt: now,
      updatedAt: now
    };
    this.data.orders.push(newOrder);
    this.saveToStorage();
    return newOrder;
  }

  updateOrder(id: string, updates: Partial<Order>): Order | undefined {
    const index = this.data.orders.findIndex(o => o.id === id);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    this.data.orders[index] = { ...this.data.orders[index], ...updates, updatedAt: now };
    this.saveToStorage();
    return this.data.orders[index];
  }

  getMeetingRooms(): MeetingRoom[] {
    return this.data.meetingRooms;
  }

  getMeetingBookings(roomId?: string): MeetingBooking[];
  getMeetingBookings(roomId?: string, page?: number, pageSize?: number): PageResult<MeetingBooking>;
  getMeetingBookings(roomId?: string, page?: number, pageSize?: number): PageResult<MeetingBooking> | MeetingBooking[] {
    let bookings = this.data.meetingBookings;
    if (roomId) {
      bookings = bookings.filter(b => b.meetingRoomId === roomId);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(bookings, page, pageSize);
    }
    return bookings;
  }

  createMeetingBooking(booking: Omit<MeetingBooking, 'id' | 'createdAt' | 'updatedAt'>): MeetingBooking {
    const now = new Date().toISOString();
    const newBooking: MeetingBooking = {
      ...booking,
      id: this.generateId('meeting'),
      createdAt: now,
      updatedAt: now
    };
    this.data.meetingBookings.push(newBooking);
    this.saveToStorage();
    return newBooking;
  }

  getWellnessFacilities(): WellnessFacility[] {
    return this.data.wellnessFacilities;
  }

  getWellnessBookings(facilityId?: string): WellnessBooking[];
  getWellnessBookings(facilityId?: string, page?: number, pageSize?: number): PageResult<WellnessBooking>;
  getWellnessBookings(facilityId?: string, page?: number, pageSize?: number): PageResult<WellnessBooking> | WellnessBooking[] {
    let bookings = this.data.wellnessBookings;
    if (facilityId) {
      bookings = bookings.filter(b => b.facilityId === facilityId);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(bookings, page, pageSize);
    }
    return bookings;
  }

  createWellnessBooking(booking: Omit<WellnessBooking, 'id' | 'createdAt' | 'updatedAt'>): WellnessBooking {
    const now = new Date().toISOString();
    const newBooking: WellnessBooking = {
      ...booking,
      id: this.generateId('wellness'),
      createdAt: now,
      updatedAt: now
    };
    this.data.wellnessBookings.push(newBooking);
    this.saveToStorage();
    return newBooking;
  }

  getStaff(position?: string): Staff[];
  getStaff(position?: string, page?: number, pageSize?: number): PageResult<Staff>;
  getStaff(position?: string, page?: number, pageSize?: number): PageResult<Staff> | Staff[] {
    let staff = this.data.staff;
    if (position) {
      staff = staff.filter(s => s.position === position);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(staff, page, pageSize);
    }
    return staff;
  }

  getStaffById(id: string): Staff | undefined {
    return this.data.staff.find(s => s.id === id);
  }

  getSchedules(staffId?: string, date?: string): Schedule[] {
    let schedules = this.data.schedules;
    if (staffId) {
      schedules = schedules.filter(s => s.staffId === staffId);
    }
    if (date) {
      schedules = schedules.filter(s => s.date === date);
    }
    return schedules;
  }

  updateSchedule(id: string, updates: Partial<Schedule>): Schedule | undefined {
    const index = this.data.schedules.findIndex(s => s.id === id);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    this.data.schedules[index] = { ...this.data.schedules[index], ...updates, updatedAt: now };
    this.saveToStorage();
    return this.data.schedules[index];
  }

  getEquipmentCategories(): EquipmentCategory[] {
    return this.data.equipmentCategories;
  }

  getEquipment(categoryId?: string): Equipment[];
  getEquipment(categoryId?: string, page?: number, pageSize?: number): PageResult<Equipment>;
  getEquipment(categoryId?: string, page?: number, pageSize?: number): PageResult<Equipment> | Equipment[] {
    let equipment = this.data.equipment;
    if (categoryId) {
      equipment = equipment.filter(e => e.categoryId === categoryId);
    }
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(equipment, page, pageSize);
    }
    return equipment;
  }

  getWorkOrders(status?: string): WorkOrder[];
  getWorkOrders(status?: string, page?: number, pageSize?: number): PageResult<WorkOrder>;
  getWorkOrders(status?: string, page?: number, pageSize?: number): PageResult<WorkOrder> | WorkOrder[] {
    let workOrders = this.data.workOrders;
    if (status) {
      workOrders = workOrders.filter(w => w.status === status);
    }
    const sorted = workOrders.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(sorted, page, pageSize);
    }
    return sorted;
  }

  createWorkOrder(workOrder: Omit<WorkOrder, 'id' | 'createdAt' | 'updatedAt'>): WorkOrder {
    const now = new Date().toISOString();
    const newWorkOrder: WorkOrder = {
      ...workOrder,
      id: this.generateId('wo'),
      createdAt: now,
      updatedAt: now
    };
    this.data.workOrders.push(newWorkOrder);
    this.saveToStorage();
    return newWorkOrder;
  }

  updateWorkOrder(id: string, updates: Partial<WorkOrder>): WorkOrder | undefined {
    const index = this.data.workOrders.findIndex(w => w.id === id);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    this.data.workOrders[index] = { ...this.data.workOrders[index], ...updates, updatedAt: now };
    this.saveToStorage();
    return this.data.workOrders[index];
  }

  updateWorkOrderStatus(id: string, status: WorkOrderStatus): WorkOrder | undefined {
    const workOrder = this.updateWorkOrder(id, { status });
    if (workOrder) {
      if (status === 'in-progress') {
        workOrder.startedAt = new Date().toISOString();
      } else if (status === 'completed') {
        workOrder.completedAt = new Date().toISOString();
        workOrder.actualCompletionTime = new Date().toISOString();
      }
      this.saveToStorage();
    }
    return workOrder;
  }

  getWorkOrdersList(status?: string): WorkOrder[] {
    let workOrders = this.data.workOrders;
    if (status) {
      workOrders = workOrders.filter(w => w.status === status);
    }
    return workOrders.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getEnergyRecords(): EnergyRecord[];
  getEnergyRecords(page: number, pageSize: number): PageResult<EnergyRecord>;
  getEnergyRecords(page?: number, pageSize?: number): PageResult<EnergyRecord> | EnergyRecord[] {
    const sorted = [...this.data.energyRecords].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    if (page !== undefined && pageSize !== undefined) {
      return this.paginate(sorted, page, pageSize);
    }
    return sorted;
  }

  getEnergyOverview() {
    return getEnergySummary();
  }

  getDashboardOverview(): DashboardData {
    return getDashboardData();
  }

  async getRecommendations(userId: string): Promise<{ userId: string; recommendations: RoomTypeRecommendation[]; generatedAt: string }> {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    const recommendations: RoomTypeRecommendation[] = this.data.roomTypes
      .slice(0, 3)
      .map(rt => ({
        roomType: rt,
        score: Math.floor(Math.random() * 30) + 70,
        reason: `根据您的偏好推荐${rt.name}`
      }));

    return {
      userId,
      recommendations,
      generatedAt: new Date().toISOString()
    };
  }

  async recommendRoomTypes(
    checkIn: Date,
    checkOut: Date,
    preferences?: { guests: number; budget?: number; floor?: number; facilities?: string[] },
  ): Promise<RoomTypeRecommendation[]> {
    const nights = Math.ceil(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24),
    );
    const guests = preferences?.guests || 1;
    
    return this.data.roomTypes
      .filter(rt => rt.maxOccupancy >= guests)
      .map(rt => {
        let score = 80 + Math.random() * 20;
        const reasons: string[] = [];

        if (preferences?.budget && rt.basePrice * nights <= preferences.budget) {
          score += 10;
          reasons.push('价格符合预算');
        }
        if (preferences?.floor && rt.floorRange.includes(String(preferences.floor))) {
          score += 5;
          reasons.push('楼层符合偏好');
        }
        if (preferences?.facilities && preferences.facilities.every(f => rt.facilities?.includes(f))) {
          score += 10;
          reasons.push('设施匹配');
        }

        return {
          roomType: rt,
          score: Math.min(100, score),
          reason: reasons.length > 0 ? reasons.join('，') : '综合推荐'
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  async recommendMenuItems(
    categoryId?: string,
    limit: number = 10,
    preferences?: { dietary?: 'vegetarian' | 'non-vegetarian'; excludeSpicy?: boolean; timeOfDay?: 'breakfast' | 'lunch' | 'dinner' }
  ): Promise<MenuItem[]> {
    let items = this.data.menuItems;

    if (categoryId) {
      items = items.filter(m => m.categoryId === categoryId);
    }
    if (preferences?.dietary === 'vegetarian') {
      items = items.filter(m => m.isVegetarian);
    }
    if (preferences?.excludeSpicy) {
      items = items.filter(m => !m.isSpicy);
    }

    return items
      .sort((a, b) => {
        const scoreA = a.rating * 15 + (a.soldCount / 100) * 10 + (a.isRecommended ? 10 : 0);
        const scoreB = b.rating * 15 + (b.soldCount / 100) * 10 + (b.isRecommended ? 10 : 0);
        return scoreB - scoreA;
      })
      .slice(0, limit);
  }

  async recommendWellnessSlots(
    facilityId: string,
    date: Date,
    limit: number = 5
  ): Promise<TimeSlot[]> {
    const facility = this.data.wellnessFacilities.find(f => f.id === facilityId);
    if (!facility) return [];

    const timeSlots: TimeSlot[] = [];
    const startHour = 8;
    const endHour = 22;

    for (let hour = startHour; hour < endHour; hour++) {
      const isPeak = hour >= 12 && hour <= 14 || hour >= 18 && hour <= 20;
      const currentCapacity = Math.floor(Math.random() * facility.capacity);
      
      timeSlots.push({
        startTime: `${String(hour).padStart(2, '0')}:00`,
        endTime: `${String(hour + 1).padStart(2, '0')}:00`,
        maxCapacity: facility.capacity,
        currentCapacity,
        price: facility.hourlyRate || facility.pricePerHour,
      });
    }

    return timeSlots
      .sort((a, b) => {
        const scoreA = 100 - a.currentCapacity / a.maxCapacity * 50 + (a.currentCapacity < a.maxCapacity * 0.3 ? 15 : 0);
        const scoreB = 100 - b.currentCapacity / b.maxCapacity * 50 + (b.currentCapacity < b.maxCapacity * 0.3 ? 15 : 0);
        return scoreB - scoreA;
      })
      .slice(0, limit);
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order | undefined> {
    const order = this.data.orders.find(o => o.id === orderId);
    if (!order) return undefined;

    order.status = status;
    order.updatedAt = new Date().toISOString();
    this.saveToStorage();
    return order;
  }
}

export const mockService = new MockService();
