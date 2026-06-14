import type { Booking, BookingStatus } from '../../types';
import { mockRoomTypes, mockRooms } from './rooms';
import { mockGuests } from './users';

const now = new Date();

const statuses: BookingStatus[] = ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled', 'no-show'];
const sources: Booking['source'][] = ['online', 'phone', 'walk-in', 'ota', 'corporate'];

const generateBookingNumber = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `BK${year}${month}${day}${random}`;
};

const generateBookings = (): Booking[] => {
  const bookings: Booking[] = [];
  const occupiedRooms = mockRooms.filter(r => r.status === 'occupied');

  for (let i = 0; i < 50; i++) {
    const guest = mockGuests[i % mockGuests.length];
    const roomType = mockRoomTypes[Math.floor(Math.random() * mockRoomTypes.length)];
    const daysAhead = Math.floor(Math.random() * 30) - 10;
    const checkIn = new Date(now.getTime() + daysAhead * 86400000);
    const nights = Math.floor(Math.random() * 5) + 1;
    const checkOut = new Date(checkIn.getTime() + nights * 86400000);
    const isWeekend = checkIn.getDay() === 0 || checkIn.getDay() === 6;
    const status = daysAhead < -1 ? 'checked-out' : 
                   daysAhead < 0 ? 'checked-in' :
                   statuses[Math.floor(Math.random() * 3)];
    
    const isOccupied = status === 'checked-in' && occupiedRooms.length > 0;
    const assignedRoom = isOccupied ? occupiedRooms[i % occupiedRooms.length] : undefined;

    const basePrice = isWeekend ? roomType.weekendPrice : roomType.basePrice;
    const totalPrice = basePrice * nights + Math.floor(Math.random() * 200);
    const deposit = Math.floor(totalPrice * 0.3);
    const paidAmount = status === 'cancelled' ? deposit : 
                       status === 'checked-out' ? totalPrice :
                       Math.floor(totalPrice * Math.random());

    const booking: Booking = {
      id: `booking-${String(i + 1).padStart(4, '0')}`,
      bookingNumber: generateBookingNumber(checkIn),
      userId: guest.id,
      guestName: `${guest.lastName}${guest.firstName}`,
      guestPhone: guest.phone,
      guestEmail: guest.email,
      guestIdCard: guest.idCard,
      roomTypeId: roomType.id,
      roomId: assignedRoom?.id,
      resourceType: 'room',
      resourceId: assignedRoom?.id || roomType.id,
      name: `${roomType.name}预订`,
      startTime: checkIn,
      endTime: checkOut,
      checkInDate: checkIn.toISOString().split('T')[0],
      checkOutDate: checkOut.toISOString().split('T')[0],
      nights,
      adults: Math.floor(Math.random() * 2) + 1,
      children: Math.floor(Math.random() * 3),
      totalPrice,
      deposit,
      paidAmount,
      paymentMethod: ['card', 'alipay', 'wechat', 'cash'][Math.floor(Math.random() * 4)] as any,
      status,
      specialRequests: Math.random() > 0.7 ? '希望高楼层、安静房间' : undefined,
      source: sources[Math.floor(Math.random() * sources.length)],
      cancellationReason: status === 'cancelled' ? '行程变更' : undefined,
      cancelledAt: status === 'cancelled' ? new Date(checkIn.getTime() - 86400000).toISOString() : undefined,
      checkedInAt: status === 'checked-in' || status === 'checked-out' ? new Date(checkIn.getTime() + 50400000).toISOString() : undefined,
      checkedOutAt: status === 'checked-out' ? new Date(checkOut.getTime() + 36000000).toISOString() : undefined,
      addOns: Math.random() > 0.5 ? [
        { name: '早餐', quantity: 2, price: 88 },
        { name: '迷你吧消费', quantity: 1, price: 120 }
      ] : undefined,
      discount: Math.random() > 0.8 ? Math.floor(totalPrice * 0.1) : 0,
      discountReason: Math.random() > 0.8 ? '会员折扣' : undefined,
      createdAt: new Date(checkIn.getTime() - Math.random() * 10 * 86400000).toISOString(),
      updatedAt: now.toISOString()
    };

    bookings.push(booking);
  }

  return bookings;
};

export const mockBookings: Booking[] = generateBookings();

export const getActiveBookings = () => mockBookings.filter(
  b => b.status === 'confirmed' || b.status === 'checked-in'
);

export const getTodayBookings = () => {
  const today = now.toISOString().split('T')[0];
  return mockBookings.filter(
    b => b.checkInDate === today || b.checkOutDate === today
  );
};

export default mockBookings;
