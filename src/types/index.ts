export type UserRole = "admin" | "manager" | "reception" | "staff" | "guest" | "waiter" | "supervisor";

export type ResourceType = 'room' | 'meeting' | 'wellness';

export type TimerType = 'booking_lock' | 'kitchen_order' | 'work_order' | 'schedule_approval';

export type BookingStatus = 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled' | 'no-show' | 'locked' | 'completed' | 'no_show' | 'expired';

export type OrderStatus = 'pending' | 'preparing' | 'served' | 'completed' | 'cancelled' | 'escalated' | 'ready';

export type WorkOrderStatus = 'open' | 'assigned' | 'in-progress' | 'in_progress' | 'completed' | 'cancelled' | 'escalated' | 'pending';

export type OrderType = 'dine-in' | 'takeout' | 'delivery' | 'room-service';

export type PaymentMethod = 'cash' | 'card' | 'alipay' | 'wechat' | 'bank-transfer';

export type RoomStatus = 'available' | 'occupied' | 'maintenance' | 'cleaning' | 'reserved';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type EquipmentStatus = 'normal' | 'warning' | 'fault' | 'maintenance';

export type FacilityType = 'gym' | 'pool' | 'spa' | 'yoga' | 'sauna' | 'tennis' | 'golf';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  role?: UserRole;
}

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  guest: 0,
  waiter: 1,
  staff: 1,
  supervisor: 2,
  reception: 2,
  manager: 3,
  admin: 4,
};

export interface User extends BaseEntity {
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  firstName: string;
  lastName: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  birthDate?: string;
  address?: string;
  idCard?: string;
  loyaltyPoints: number;
  memberLevel?: 'standard' | 'silver' | 'gold' | 'platinum';
  preferences?: {
    smoking?: boolean;
    floor?: number;
    view?: string;
    bedType?: string;
  };
}

export interface UserViolation extends BaseEntity {
  userId: string;
  noShowCount: number;
  cancellationCount: number;
  isFrozen: boolean;
  frozenUntil?: string;
}

export interface ScheduleChangeRequest extends BaseEntity {
  staffId: string;
  staffName: string;
  originalScheduleId: string;
  originalShiftType?: string;
  targetDate: string;
  targetShiftType: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  processedBy?: string;
  approvedAt?: string;
}

export interface Notification {
  id: string;
  userId?: string;
  role?: UserRole;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  actionUrl?: string;
  data?: Record<string, any>;
}

export interface ActiveTimer {
  id: string;
  type: TimerType;
  targetId: string;
  startTime: Date;
  duration: number;
  callback: () => void;
}

export interface TrendDataPoint {
  date: string;
  value: number;
}

export interface TrendData {
  occupancyRate: TrendDataPoint[];
  revenue: TrendDataPoint[];
  energyConsumption: TrendDataPoint[];
  turnoverRate: TrendDataPoint[];
}

export interface KPIData {
  totalRevenue: number;
  totalBookings: number;
  averageOccupancy: number;
  averageDailyRate: number;
  customerSatisfaction: number;
  activeGuests: number;
  todayCheckIns: number;
  todayCheckOuts: number;
}

export interface RealtimeStatus {
  occupiedRooms: number;
  availableRooms: number;
  activeOrders: number;
  pendingWorkOrders: number;
  staffOnDuty: number;
  lastUpdated: string;
}

export interface DashboardFilters {
  area: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  timeRange: '7d' | '30d' | '90d';
  granularity?: 'day' | 'week' | 'month';
}

export interface MonthlyReportData {
  period: string;
  totalRevenue: number;
  averageOccupancyRate: number;
  totalBookings: number;
  cancellationRate: number;
  averageDailyRate: number;
  revenuePerAvailableRoom: number;
  customerSatisfaction: number;
  energyCost: number;
  laborCost: number;
  maintenanceCost: number;
  topPerformingRoomTypes: Array<{
    name: string;
    revenue: number;
    occupancy: number;
  }>;
}

export interface RoomTypeRecommendation {
  roomType: RoomType;
  score: number;
  reason: string;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  maxCapacity: number;
  currentCapacity: number;
  price: number;
  isPeak?: boolean;
}

export interface RoomType extends BaseEntity {
  name: string;
  nameEn: string;
  description: string;
  basePrice: number;
  weekendPrice: number;
  holidayPrice: number;
  maxOccupancy: number;
  area: number;
  bedType: string;
  bedCount: number;
  floorRange: string;
  amenities: string[];
  facilities: string[];
  images: string[];
  cancellationPolicy: string;
  refundPolicy: string;
  totalRooms: number;
  availableRooms: number;
  occupancyRate: number;
  rating: number;
  reviewCount: number;
}

export interface Room extends BaseEntity {
  roomNumber: string;
  floor: number;
  building: string;
  roomTypeId: string;
  status: RoomStatus;
  view: string;
  orientation: string;
  area: number;
  hasWindow: boolean;
  hasBalcony: boolean;
  lastCleanedAt?: string;
  lastMaintainedAt?: string;
  nextMaintenanceAt?: string;
  notes?: string;
  facilities: string[];
  currentBookingId?: string;
}

export interface Booking extends BaseEntity {
  bookingNumber: string;
  userId: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  guestIdCard?: string;
  roomTypeId: string;
  roomId?: string;
  resourceType: ResourceType;
  resourceId: string;
  name: string;
  startTime: Date;
  endTime: Date;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  totalPrice: number;
  deposit: number;
  paidAmount: number;
  paymentMethod?: PaymentMethod;
  status: BookingStatus;
  lockedUntil?: string;
  specialRequests?: string;
  source: 'online' | 'phone' | 'walk-in' | 'ota' | 'corporate';
  cancellationReason?: string;
  cancelledAt?: string;
  checkedInAt?: string;
  checkedOutAt?: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  addOns?: {
    name: string;
    quantity: number;
    price: number;
  }[];
  discount?: number;
  discountReason?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  sort: number;
}

export interface MenuItem extends BaseEntity {
  categoryId: string;
  category: string;
  name: string;
  nameEn: string;
  description: string;
  price: number;
  cost: number;
  image?: string;
  ingredients?: string[];
  allergens?: string[];
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  preparationTime: number;
  isAvailable: boolean;
  isRecommended: boolean;
  isSpicy: boolean;
  isVegetarian: boolean;
  spiceLevel?: number;
  stock: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
  tags: string[];
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  notes?: string;
  status?: OrderStatus;
  preparedAt?: string;
  servedAt?: string;
}

export interface Order extends BaseEntity {
  orderNumber: string;
  type: 'dine-in' | 'takeout' | 'delivery' | 'room-service';
  status: OrderStatus;
  tableNumber?: string;
  roomId?: string;
  roomNumber?: string;
  userId?: string;
  guestName?: string;
  guestPhone?: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  waiterId?: string;
  notes?: string;
  placedAt: string;
  confirmedAt?: string;
  preparedAt?: string;
  servedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  estimatedDeliveryTime?: number;
  deliveryAddress?: string;
}

export interface MeetingRoom extends BaseEntity {
  name: string;
  floor: number;
  building: string;
  capacity: number;
  area: number;
  layoutType: 'boardroom' | 'theater' | 'classroom' | 'u-shape' | 'hollow-square' | 'reception';
  basePricePerHour: number;
  hourlyRate: number;
  weekendPricePerHour: number;
  amenities: string[];
  facilities: string[];
  equipment: string[];
  images: string[];
  description: string;
  minBookingHours: number;
  maxBookingHours: number;
  cancellationPolicy: string;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
}

export interface MeetingBooking extends BaseEntity {
  meetingRoomId: string;
  bookingNumber: string;
  userId: string;
  organizerName: string;
  organizerPhone: string;
  organizerEmail?: string;
  title: string;
  description?: string;
  attendeeCount: number;
  startTime: string;
  endTime: string;
  duration: number;
  totalPrice: number;
  deposit: number;
  paidAmount: number;
  status: BookingStatus;
  paymentMethod?: PaymentMethod;
  services?: {
    name: string;
    quantity: number;
    price: number;
  }[];
  equipmentRental?: {
    name: string;
    quantity: number;
    price: number;
  }[];
  cateringRequirement?: string;
  specialRequests?: string;
}

export interface WellnessFacility extends BaseEntity {
  name: string;
  type: FacilityType;
  floor: number;
  building: string;
  area: number;
  capacity: number;
  pricePerSession: number;
  pricePerHour: number;
  hourlyRate: number;
  openingTime: string;
  closingTime: string;
  amenities: string[];
  images: string[];
  description: string;
  instructors?: string[];
  sessionDuration: number;
  maxAttendeesPerSession: number;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
}

export interface WellnessBooking extends BaseEntity {
  facilityId: string;
  bookingNumber: string;
  userId: string;
  guestName: string;
  guestPhone: string;
  type: 'session' | 'hourly';
  activityName?: string;
  instructorId?: string;
  startTime: string;
  endTime: string;
  duration: number;
  attendeeCount: number;
  totalPrice: number;
  paidAmount: number;
  status: BookingStatus;
  paymentMethod?: PaymentMethod;
  specialRequests?: string;
  notes?: string;
}

export interface Staff extends BaseEntity {
  employeeId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  gender: 'male' | 'female' | 'other';
  birthDate: string;
  phone: string;
  email: string;
  department: string;
  position: string;
  positionLevel: 'trainee' | 'junior' | 'senior' | 'supervisor' | 'manager' | 'director';
  hireDate: string;
  salary: number;
  workStatus: 'active' | 'on-leave' | 'suspended' | 'resigned';
  departmentId?: string;
  supervisorId?: string;
  skills: string[];
  certifications?: {
    name: string;
    issuer: string;
    issuedAt: string;
    expiresAt?: string;
  }[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  address: string;
  idCard: string;
  avatar?: string;
}

export interface Schedule extends BaseEntity {
  staffId: string;
  staffName: string;
  department: string;
  position: string;
  date: string;
  shiftType: 'morning' | 'afternoon' | 'night' | 'double' | 'off';
  startTime: string;
  endTime: string;
  breakStartTime?: string;
  breakEndTime?: string;
  actualStartTime?: string;
  actualEndTime?: string;
  workHours: number;
  overtimeHours?: number;
  isLeave: boolean;
  leaveType?: 'annual' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'other';
  leaveReason?: string;
  swapWithStaffId?: string;
  notes?: string;
}

export interface EquipmentCategory {
  id: string;
  name: string;
  description?: string;
  maintenanceIntervalDays: number;
}

export interface Equipment extends BaseEntity {
  equipmentCode: string;
  name: string;
  categoryId: string;
  brand: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  purchasePrice: number;
  currentValue: number;
  location: string;
  status: EquipmentStatus;
  lastMaintenanceDate?: string;
  nextMaintenanceDate: string;
  maintenanceCount: number;
  totalMaintenanceCost: number;
  warrantyExpiryDate?: string;
  supplier: string;
  supplierContact: string;
  specifications?: Record<string, string>;
  notes?: string;
  assignedToStaffId?: string;
}

export interface WorkOrderItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface WorkOrder extends BaseEntity {
  workOrderNumber: string;
  type: 'maintenance' | 'repair' | 'inspection' | 'installation' | 'cleaning';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: WorkOrderStatus;
  equipmentId?: string;
  equipmentName?: string;
  location: string;
  reportedBy: string;
  reportedAt: string;
  reporterPhone?: string;
  description: string;
  images?: string[];
  assignedToStaffId?: string;
  assignedToStaffName?: string;
  assignedAt?: string;
  startedAt?: string;
  completedAt?: string;
  estimatedCompletionTime?: string;
  actualCompletionTime?: string;
  laborHours?: number;
  laborCost?: number;
  parts?: WorkOrderItem[];
  materials?: WorkOrderItem[];
  totalCost: number;
  resolution?: string;
  qualityCheck?: {
    checkedBy: string;
    checkedAt: string;
    result: 'pass' | 'fail' | 'follow-up';
    notes?: string;
  };
  feedback?: string;
  rating?: number;
}

export interface EnergyRecord extends BaseEntity {
  date: string;
  hour?: number;
  building: string;
  floor?: string;
  area?: string;
  electricityUsage: number;
  electricityCost: number;
  waterUsage: number;
  waterCost: number;
  gasUsage: number;
  gasCost: number;
  hvacUsage?: number;
  hvacCost?: number;
  lightingUsage?: number;
  lightingCost?: number;
  totalCost: number;
  temperature?: number;
  humidity?: number;
  occupancyRate?: number;
  weatherCondition?: string;
  notes?: string;
}

export interface DashboardData {
  overview: {
    todayCheckIns: number;
    todayCheckOuts: number;
    todayRevenue: number;
    occupancyRate: number;
    averageDailyRate: number;
    revenuePerAvailableRoom: number;
    totalRevenue: number;
    totalBookings: number;
    totalGuests: number;
  };
  revenueTrend: {
    dates: string[];
    revenue: number[];
    occupancy: number[];
  };
  roomTypeDistribution: {
    name: string;
    value: number;
    color: string;
  }[];
  departmentPerformance: {
    department: string;
    revenue: number;
    target: number;
    achievement: number;
  }[];
  recentBookings: Booking[];
  recentOrders: Order[];
  pendingWorkOrders: WorkOrder[];
  lowStockItems: {
    id: string;
    name: string;
    stock: number;
    minStock: number;
  }[];
  staffOnDuty: {
    department: string;
    count: number;
    staff: {
      id: string;
      name: string;
      position: string;
      shift: string;
    }[];
  }[];
}

export interface RecommendationResult<T> {
  items: T[];
  score: number;
  reason: string;
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
