import type { MeetingRoom, MeetingBooking } from '../../types';
import { mockGuests } from './users';

const now = new Date().toISOString();

const meetingRoomsData = [
  {
    id: 'meeting-001',
    name: '百合厅',
    floor: 2,
    building: 'B座',
    capacity: 10,
    area: 50,
    layoutType: 'boardroom' as const,
    basePricePerHour: 500,
    hourlyRate: 500,
    weekendPricePerHour: 600,
    amenities: ['高速WiFi', '投影仪', '白板', '音响系统', '视频会议', '空调', '茶水服务'],
    facilities: ['高速WiFi', '投影仪', '白板', '音响系统', '视频会议', '空调', '茶水服务'],
    equipment: ['投影仪', '幕布', '白板笔', '激光笔', '麦克风'],
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    description: '精致小型会议室，适合10人以内的董事会会议或重要商务洽谈。',
    minBookingHours: 1,
    maxBookingHours: 8,
    cancellationPolicy: '会议前24小时可免费取消',
    isAvailable: true,
    rating: 4.8,
    reviewCount: 156,
  },
  {
    id: 'meeting-002',
    name: '玫瑰厅',
    floor: 2,
    building: 'B座',
    capacity: 20,
    area: 80,
    layoutType: 'u-shape' as const,
    basePricePerHour: 800,
    hourlyRate: 800,
    weekendPricePerHour: 1000,
    amenities: ['高速WiFi', '投影仪', '白板', '音响系统', '视频会议', '空调', '茶水服务', '茶歇服务'],
    facilities: ['高速WiFi', '投影仪', '白板', '音响系统', '视频会议', '空调', '茶水服务', '茶歇服务'],
    equipment: ['投影仪', '幕布', '白板', '无线麦克风', '会议电话'],
    images: ['https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800'],
    description: '中型会议室，U型布局适合研讨会、培训课程等20人以内的活动。',
    minBookingHours: 2,
    maxBookingHours: 12,
    cancellationPolicy: '会议前24小时可免费取消',
    isAvailable: true,
    rating: 4.7,
    reviewCount: 234,
  },
  {
    id: 'meeting-003',
    name: '牡丹厅',
    floor: 3,
    building: 'B座',
    capacity: 50,
    area: 150,
    layoutType: 'theater' as const,
    basePricePerHour: 1500,
    hourlyRate: 1500,
    weekendPricePerHour: 2000,
    amenities: ['高速WiFi', '高清投影仪', '专业音响', '灯光系统', '视频会议', '空调', '茶水服务', '茶歇服务', '签到台'],
    facilities: ['高速WiFi', '高清投影仪', '专业音响', '灯光系统', '视频会议', '空调', '茶水服务', '茶歇服务', '签到台'],
    equipment: ['高清投影仪', '电动幕布', '专业音响系统', '手持麦克风', '领夹麦克风', '调音台'],
    images: ['https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800'],
    description: '大型多功能会议厅，可容纳50人，适合发布会、大型研讨会等活动。',
    minBookingHours: 2,
    maxBookingHours: 24,
    cancellationPolicy: '会议前48小时可免费取消',
    isAvailable: true,
    rating: 4.9,
    reviewCount: 189,
  },
  {
    id: 'meeting-004',
    name: '荷花厅',
    floor: 3,
    building: 'B座',
    capacity: 30,
    area: 100,
    layoutType: 'classroom' as const,
    basePricePerHour: 1000,
    weekendPricePerHour: 1200,
    amenities: ['高速WiFi', '投影仪', '白板', '音响系统', '空调', '茶水服务'],
    equipment: ['投影仪', '幕布', '白板', '麦克风'],
    images: ['https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=800'],
    description: '教室式布局会议室，适合培训讲座、产品演示等30人以内的活动。',
    minBookingHours: 1,
    maxBookingHours: 12,
    cancellationPolicy: '会议前24小时可免费取消',
    isAvailable: true,
    rating: 4.6,
    reviewCount: 145,
  },
  {
    id: 'meeting-005',
    name: '紫荆厅',
    floor: 5,
    building: 'B座',
    capacity: 100,
    area: 300,
    layoutType: 'hollow-square' as const,
    basePricePerHour: 3000,
    weekendPricePerHour: 4000,
    amenities: ['高速WiFi', '双投影仪', '专业音响', '灯光系统', '视频直播', '空调', '茶水服务', '茶歇服务', 'VIP休息区'],
    equipment: ['双高清投影仪', 'LED大屏', '专业音响系统', '多个麦克风', '直播设备'],
    images: ['https://images.unsplash.com/photo-1462826303086-329426d1aef5?w=800'],
    description: '豪华宴会厅，可容纳100人，适合大型宴会、年会、庆典等活动。',
    minBookingHours: 4,
    maxBookingHours: 24,
    cancellationPolicy: '会议前72小时可免费取消',
    isAvailable: true,
    rating: 4.9,
    reviewCount: 267,
  },
  {
    id: 'meeting-006',
    name: '商务中心',
    floor: 1,
    building: 'A座',
    capacity: 4,
    area: 20,
    layoutType: 'reception' as const,
    basePricePerHour: 200,
    weekendPricePerHour: 250,
    amenities: ['高速WiFi', '打印服务', '传真服务', '电脑使用', '空调', '茶水服务'],
    equipment: ['电脑', '打印机', '传真机', '扫描仪'],
    images: ['https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800'],
    description: '小型商务中心，提供临时办公和商务服务。',
    minBookingHours: 1,
    maxBookingHours: 8,
    cancellationPolicy: '使用前2小时可免费取消',
    isAvailable: true,
    rating: 4.5,
    reviewCount: 312,
  }
];

export const mockMeetingRooms: MeetingRoom[] = meetingRoomsData.map(room => ({
  ...room,
  hourlyRate: room.basePricePerHour,
  facilities: [...room.amenities],
  createdAt: now,
  updatedAt: now
}));

const generateBookingNumber = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `MB${year}${month}${day}${random}`;
};

const generateMeetingBookings = (): MeetingBooking[] => {
  const bookings: MeetingBooking[] = [];
  const now = new Date();

  for (let i = 0; i < 20; i++) {
    const room = mockMeetingRooms[Math.floor(Math.random() * mockMeetingRooms.length)];
    const guest = mockGuests[i % mockGuests.length];
    const daysAhead = Math.floor(Math.random() * 14) - 3;
    const startDate = new Date(now.getTime() + daysAhead * 86400000);
    startDate.setHours(9 + Math.floor(Math.random() * 6), 0, 0, 0);
    const duration = Math.floor(Math.random() * 4) + 1;
    const endDate = new Date(startDate.getTime() + duration * 3600000);
    const isWeekend = startDate.getDay() === 0 || startDate.getDay() === 6;
    const status: MeetingBooking['status'] = daysAhead < 0 ? 'checked-out' :
                                             daysAhead < 1 ? 'confirmed' :
                                             ['pending', 'confirmed', 'cancelled'][Math.floor(Math.random() * 3)] as any;

    const pricePerHour = isWeekend ? room.weekendPricePerHour : room.basePricePerHour;
    const totalPrice = pricePerHour * duration;
    const deposit = Math.floor(totalPrice * 0.3);
    const paidAmount = status === 'cancelled' ? deposit :
                       status === 'checked-out' ? totalPrice :
                       Math.floor(totalPrice * Math.random());

    bookings.push({
      id: `meeting-booking-${String(i + 1).padStart(3, '0')}`,
      meetingRoomId: room.id,
      bookingNumber: generateBookingNumber(startDate),
      userId: guest.id,
      organizerName: `${guest.lastName}${guest.firstName}`,
      organizerPhone: guest.phone,
      organizerEmail: guest.email,
      title: ['季度总结会议', '产品发布会', '客户洽谈会', '培训课程', '董事会', '年会'][Math.floor(Math.random() * 6)],
      description: Math.random() > 0.5 ? '重要会议，请提前准备设备' : undefined,
      attendeeCount: Math.floor(Math.random() * room.capacity) + 1,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      duration,
      totalPrice,
      deposit,
      paidAmount,
      status,
      paymentMethod: ['card', 'alipay', 'wechat', 'bank-transfer'][Math.floor(Math.random() * 4)] as any,
      services: Math.random() > 0.5 ? [
        { name: '茶歇服务', quantity: 1, price: 200 },
        { name: '签到台', quantity: 1, price: 100 }
      ] : undefined,
      equipmentRental: Math.random() > 0.7 ? [
        { name: '额外麦克风', quantity: 2, price: 50 }
      ] : undefined,
      cateringRequirement: Math.random() > 0.6 ? '请提供咖啡、茶和点心' : undefined,
      specialRequests: Math.random() > 0.7 ? '需要投影仪和白板' : undefined,
      createdAt: new Date(startDate.getTime() - Math.random() * 7 * 86400000).toISOString(),
      updatedAt: now.toISOString()
    });
  }

  return bookings;
};

export const mockMeetingBookings: MeetingBooking[] = generateMeetingBookings();

export const getActiveMeetingBookings = () => mockMeetingBookings.filter(
  b => b.status === 'confirmed'
);

export default {
  meetingRooms: mockMeetingRooms,
  meetingBookings: mockMeetingBookings
};
