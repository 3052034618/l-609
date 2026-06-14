import type { DashboardData } from '../../types';
import { mockBookings } from './bookings';
import { mockOrders } from './dining';
import { mockWorkOrders } from './equipment';
import { mockMenuItems } from './dining';
import { mockStaff, mockSchedules } from './staff';
import { mockRoomTypes } from './rooms';

const now = new Date();

const generateDates = (days: number): string[] => {
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

const dates = generateDates(30);

const generateRevenueTrend = () => {
  const revenue: number[] = [];
  const occupancy: number[] = [];
  
  dates.forEach((date, index) => {
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseRevenue = isWeekend ? 60000 : 45000;
    const trendFactor = 1 + (index / 100);
    
    revenue.push(Math.floor(baseRevenue * trendFactor * (0.9 + Math.random() * 0.2)));
    occupancy.push(Math.floor(60 + Math.random() * 35));
  });
  
  return { dates, revenue, occupancy };
};

const generateRoomTypeDistribution = () => {
  const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272'];
  
  return mockRoomTypes.map((rt, index) => ({
    name: rt.name,
    value: rt.totalRooms,
    color: colors[index % colors.length]
  }));
};

const generateDepartmentPerformance = () => {
  const departments = [
    { name: '客房部', baseRevenue: 800000, target: 900000 },
    { name: '餐饮部', baseRevenue: 500000, target: 600000 },
    { name: '康乐部', baseRevenue: 150000, target: 180000 },
    { name: '会议部', baseRevenue: 200000, target: 250000 },
    { name: '商务中心', baseRevenue: 80000, target: 100000 }
  ];
  
  return departments.map(d => ({
    department: d.name,
    revenue: Math.floor(d.baseRevenue * (0.85 + Math.random() * 0.3)),
    target: d.target,
    achievement: Math.floor((d.baseRevenue / d.target) * 100 + Math.random() * 20 - 10)
  }));
};

const generateLowStockItems = () => {
  return mockMenuItems
    .filter(item => item.stock < 20)
    .slice(0, 10)
    .map(item => ({
      id: item.id,
      name: item.name,
      stock: item.stock,
      minStock: 20
    }));
};

const generateStaffOnDuty = () => {
  const today = now.toISOString().split('T')[0];
  const currentHour = now.getHours();
  
  const getShiftType = () => {
    if (currentHour >= 7 && currentHour < 15) return 'morning';
    if (currentHour >= 14 && currentHour < 22) return 'afternoon';
    return 'night';
  };
  
  const shiftType = getShiftType();
  
  const todaySchedules = mockSchedules.filter(
    s => s.date === today && s.shiftType === shiftType && !s.isLeave
  );
  
  const departmentMap: Record<string, typeof todaySchedules> = {};
  
  todaySchedules.forEach(s => {
    if (!departmentMap[s.department]) {
      departmentMap[s.department] = [];
    }
    departmentMap[s.department].push(s);
  });
  
  return Object.entries(departmentMap).map(([dept, schedules]) => ({
    department: dept,
    count: schedules.length,
    staff: schedules.slice(0, 5).map(s => {
      const staff = mockStaff.find(st => st.id === s.staffId);
      return {
        id: s.staffId,
        name: s.staffName,
        position: staff?.position || s.position,
        shift: s.shiftType
      };
    })
  }));
};

export const mockDashboardData: DashboardData = {
  overview: {
    todayCheckIns: Math.floor(Math.random() * 30) + 15,
    todayCheckOuts: Math.floor(Math.random() * 25) + 10,
    todayRevenue: Math.floor(Math.random() * 30000) + 40000,
    occupancyRate: 65 + Math.random() * 25,
    averageDailyRate: 650 + Math.random() * 200,
    revenuePerAvailableRoom: 500 + Math.random() * 150,
    totalRevenue: Math.floor(Math.random() * 500000) + 1500000,
    totalBookings: mockBookings.length,
    totalGuests: Math.floor(Math.random() * 5000) + 10000
  },
  revenueTrend: generateRevenueTrend(),
  roomTypeDistribution: generateRoomTypeDistribution(),
  departmentPerformance: generateDepartmentPerformance(),
  recentBookings: mockBookings.slice(-10),
  recentOrders: mockOrders.slice(-10),
  pendingWorkOrders: mockWorkOrders.filter(w => w.status !== 'completed').slice(-10),
  lowStockItems: generateLowStockItems(),
  staffOnDuty: generateStaffOnDuty()
};

export const getDashboardData = (): DashboardData => {
  return {
    ...mockDashboardData,
    overview: {
      ...mockDashboardData.overview,
      todayCheckIns: Math.floor(Math.random() * 30) + 15,
      todayCheckOuts: Math.floor(Math.random() * 25) + 10,
      todayRevenue: Math.floor(Math.random() * 30000) + 40000,
      occupancyRate: 65 + Math.random() * 25
    }
  };
};

export default mockDashboardData;
