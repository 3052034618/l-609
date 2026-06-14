import type { WellnessFacility, WellnessBooking, FacilityType } from '../../types';
import { mockGuests } from './users';

const now = new Date().toISOString();

const facilityTypes: { type: FacilityType; name: string; desc: string; price: number; hourPrice: number; capacity: number; area: number }[] = [
  { type: 'gym', name: '健身中心', desc: '配备顶级健身器材，24小时开放，提供专业教练指导服务。', price: 0, hourPrice: 100, capacity: 50, area: 300 },
  { type: 'pool', name: '室内游泳池', desc: '恒温泳池，25米标准泳道，配备专业救生员。', price: 128, hourPrice: 150, capacity: 30, area: 400 },
  { type: 'spa', name: 'SPA水疗中心', desc: '提供多种按摩、美容护理服务，专业技师团队。', price: 388, hourPrice: 288, capacity: 10, area: 250 },
  { type: 'yoga', name: '瑜伽室', desc: '专业瑜伽课程，包含哈他瑜伽、流瑜伽、阿斯汤加等。', price: 88, hourPrice: 88, capacity: 20, area: 120 },
  { type: 'sauna', name: '桑拿房', desc: '干蒸、湿蒸桑拿，促进血液循环，放松身心。', price: 68, hourPrice: 88, capacity: 8, area: 50 },
  { type: 'tennis', name: '网球场', desc: '标准网球场，专业灯光，可预约教练陪练。', price: 200, hourPrice: 200, capacity: 4, area: 670 },
  { type: 'golf', name: '高尔夫练习场', desc: '室内高尔夫练习场，专业设备，教练指导。', price: 150, hourPrice: 150, capacity: 10, area: 200 }
];

export const mockWellnessFacilities: WellnessFacility[] = facilityTypes.map((f, index) => ({
  id: `wellness-${String(index + 1).padStart(3, '0')}`,
  name: f.name,
  type: f.type,
  floor: f.type === 'pool' || f.type === 'tennis' || f.type === 'golf' ? 1 : 4,
  building: 'C座',
  area: f.area,
  capacity: f.capacity,
  pricePerSession: f.price,
  pricePerHour: f.hourPrice,
  hourlyRate: f.hourPrice,
  openingTime: f.type === 'gym' ? '00:00' : '06:00',
  closingTime: f.type === 'gym' ? '23:59' : '22:00',
  amenities: [
    '储物柜',
    '淋浴间',
    '毛巾',
    '饮用水',
    f.type === 'gym' ? '健身器械' : f.type === 'pool' ? '救生员' : f.type === 'spa' ? '浴袍' : '专业设备'
  ],
  images: [`https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800`],
  description: f.desc,
  instructors: ['李教练', '王教练', '张教练', '刘教练'].slice(0, Math.floor(Math.random() * 3) + 2),
  sessionDuration: f.type === 'spa' ? 90 : f.type === 'yoga' ? 60 : 0,
  maxAttendeesPerSession: f.type === 'yoga' ? 15 : f.type === 'spa' ? 1 : f.capacity,
  isAvailable: true,
  rating: 4.5 + Math.random() * 0.5,
  reviewCount: Math.floor(Math.random() * 300) + 50,
  createdAt: now,
  updatedAt: now
}));

const generateBookingNumber = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `WB${year}${month}${day}${random}`;
};

const generateWellnessBookings = (): WellnessBooking[] => {
  const bookings: WellnessBooking[] = [];
  const now = new Date();

  for (let i = 0; i < 25; i++) {
    const facility = mockWellnessFacilities[Math.floor(Math.random() * mockWellnessFacilities.length)];
    const guest = mockGuests[i % mockGuests.length];
    const daysAhead = Math.floor(Math.random() * 7) - 1;
    const bookingDate = new Date(now.getTime() + daysAhead * 86400000);
    const startHour = 9 + Math.floor(Math.random() * 10);
    bookingDate.setHours(startHour, 0, 0, 0);
    const duration = facility.sessionDuration || (Math.floor(Math.random() * 3) + 1) * 60;
    const endDate = new Date(bookingDate.getTime() + duration * 60000);
    const status: WellnessBooking['status'] = daysAhead < 0 ? 'checked-out' :
                                               ['pending', 'confirmed', 'cancelled'][Math.floor(Math.random() * 3)] as any;

    const isSession = facility.pricePerSession > 0 && Math.random() > 0.5;
    const price = isSession ? facility.pricePerSession : facility.pricePerHour * (duration / 60);
    const totalPrice = Math.floor(price);
    const paidAmount = status === 'cancelled' ? Math.floor(totalPrice * 0.3) :
                       status === 'checked-out' ? totalPrice :
                       Math.floor(totalPrice * Math.random());

    bookings.push({
      id: `wellness-booking-${String(i + 1).padStart(3, '0')}`,
      facilityId: facility.id,
      bookingNumber: generateBookingNumber(bookingDate),
      userId: guest.id,
      guestName: `${guest.lastName}${guest.firstName}`,
      guestPhone: guest.phone,
      type: isSession ? 'session' : 'hourly',
      activityName: facility.type === 'yoga' ? ['哈他瑜伽', '流瑜伽', '理疗瑜伽'][Math.floor(Math.random() * 3)] :
                    facility.type === 'spa' ? ['全身按摩', '面部护理', '芳香疗法'][Math.floor(Math.random() * 3)] : undefined,
      instructorId: facility.instructors ? `instructor-${Math.floor(Math.random() * 4) + 1}` : undefined,
      startTime: bookingDate.toISOString(),
      endTime: endDate.toISOString(),
      duration,
      attendeeCount: Math.floor(Math.random() * 3) + 1,
      totalPrice,
      paidAmount,
      status,
      paymentMethod: ['card', 'alipay', 'wechat', 'cash'][Math.floor(Math.random() * 4)] as any,
      specialRequests: Math.random() > 0.7 ? '请准备毛巾和饮用水' : undefined,
      notes: Math.random() > 0.8 ? '第一次体验，请多关照' : undefined,
      createdAt: new Date(bookingDate.getTime() - Math.random() * 3 * 86400000).toISOString(),
      updatedAt: now.toISOString()
    });
  }

  return bookings;
};

export const mockWellnessBookings: WellnessBooking[] = generateWellnessBookings();

export const getActiveWellnessBookings = () => mockWellnessBookings.filter(
  b => b.status === 'confirmed'
);

export default {
  facilities: mockWellnessFacilities,
  bookings: mockWellnessBookings
};
