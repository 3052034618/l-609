import { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  Clock,
  MapPin,
  Calendar,
  Phone,
  AlertCircle,
  Check,
  X,
  Plus,
  Video,
  Coffee,
  Wifi,
  Projector,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { DatePicker } from '@/components/ui/DatePicker';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { StatCard } from '@/components/ui/StatCard';
import { mockService } from '@/mock/mock.service';
import { cn } from '@/lib/utils';
import type { MeetingRoom, MeetingBooking, BookingStatus } from '@/types';

const statusConfig: Record<BookingStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'outline' }> = {
  pending: { label: '待确认', variant: 'warning' },
  confirmed: { label: '已确认', variant: 'success' },
  'checked-in': { label: '使用中', variant: 'info' },
  'checked-out': { label: '已完成', variant: 'default' },
  completed: { label: '已完成', variant: 'default' },
  cancelled: { label: '已取消', variant: 'danger' },
  'no-show': { label: '未到店', variant: 'danger' },
  no_show: { label: '未到店', variant: 'danger' },
  locked: { label: '锁定中', variant: 'gold' },
};

export default function Meetings() {
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);
  const [bookings, setBookings] = useState<MeetingBooking[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<MeetingRoom | null>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    title: '',
    attendeeCount: 1,
    organizerPhone: '',
    organizerEmail: '',
    specialRequests: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myBookingsTab, setMyBookingsTab] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setMeetingRooms(mockService.getMeetingRooms());
    const bookingsResult = mockService.getMeetingBookings(undefined, 1, 100);
    setBookings(bookingsResult.items);
  };

  const timeSlots: string[] = [];
  for (let h = 8; h < 22; h++) {
    timeSlots.push(`${String(h).padStart(2, '0')}:00`);
  }

  const getSlotStatus = (room: MeetingRoom, slot: string): 'available' | 'booked' => {
    const dateStr = selectedDate.format('YYYY-MM-DD');
    const slotStart = `${dateStr}T${slot}:00`;
    const slotEnd = `${dateStr}T${String(parseInt(slot.split(':')[0]) + 1).padStart(2, '0')}:00:00`;

    const hasConflict = bookings.some(b => {
      if (b.meetingRoomId !== room.id || b.status === 'cancelled') return false;
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      const sStart = new Date(slotStart).getTime();
      const sEnd = new Date(slotEnd).getTime();
      return sStart < bEnd && sEnd > bStart;
    });

    return hasConflict ? 'booked' : 'available';
  };

  const toggleSlot = (slot: string) => {
    if (selectedRoom && getSlotStatus(selectedRoom, slot) === 'booked') {
      return;
    }
    setSelectedSlots(prev =>
      prev.includes(slot)
        ? prev.filter(s => s !== slot)
        : [...prev, slot].sort()
    );
  };

  const hasContinuousConflict = (): boolean => {
    if (!selectedRoom || selectedSlots.length === 0) return false;
    for (const slot of selectedSlots) {
      if (getSlotStatus(selectedRoom, slot) === 'booked') {
        return true;
      }
    }
    return false;
  };

  const handleCreateBooking = async () => {
    if (!selectedRoom || selectedSlots.length === 0) {
      setError('请选择会议室和时段');
      return;
    }
    if (!bookingForm.title.trim()) {
      setError('请填写会议主题');
      return;
    }
    if (!bookingForm.organizerPhone.trim()) {
      setError('请填写联系电话');
      return;
    }
    if (hasContinuousConflict()) {
      setError('所选时段存在冲突，请重新选择');
      return;
    }

    setIsSubmitting(true);
    try {
      const sortedSlots = [...selectedSlots].sort();
      const startTime = sortedSlots[0];
      const endHour = parseInt(sortedSlots[sortedSlots.length - 1].split(':')[0]) + 1;
      const endTime = `${String(endHour).padStart(2, '0')}:00`;
      const duration = selectedSlots.length;

      const dateStr = selectedDate.format('YYYY-MM-DD');
      const totalPrice = selectedRoom.hourlyRate * duration;

      const newBooking = mockService.createMeetingBooking({
        meetingRoomId: selectedRoom.id,
        bookingNumber: `MB${dayjs().format('YYYYMMDDHHmmss')}`,
        userId: 'user-001',
        organizerName: '张三',
        organizerPhone: bookingForm.organizerPhone,
        organizerEmail: bookingForm.organizerEmail,
        title: bookingForm.title,
        attendeeCount: bookingForm.attendeeCount,
        startTime: `${dateStr}T${startTime}:00.000Z`,
        endTime: `${dateStr}T${endTime}:00.000Z`,
        duration,
        totalPrice,
        deposit: Math.floor(totalPrice * 0.3),
        paidAmount: 0,
        status: 'confirmed',
        paymentMethod: 'card',
        specialRequests: bookingForm.specialRequests || undefined,
      });

      setBookings(prev => [newBooking, ...prev]);
      setIsBookingModalOpen(false);
      setSelectedSlots([]);
      setBookingForm({ title: '', attendeeCount: 1, organizerPhone: '', organizerEmail: '', specialRequests: '' });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建预约失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    const result = mockService.getMeetingBookings(undefined, 1, 100);
    const updated = result.items.map(b =>
      b.id === bookingId ? { ...b, status: 'cancelled' as BookingStatus } : b
    );
    setBookings(updated);
  };

  const handleCheckout = (bookingId: string) => {
    const result = mockService.getMeetingBookings(undefined, 1, 100);
    const updated = result.items.map(b =>
      b.id === bookingId ? { ...b, status: 'completed' as BookingStatus } : b
    );
    setBookings(updated);
  };

  const filteredRooms = meetingRooms.filter(room => {
    const matchSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCapacity = capacityFilter
      ? room.capacity >= parseInt(capacityFilter)
      : true;
    return matchSearch && matchCapacity;
  });

  const displayBookings = myBookingsTab
    ? bookings.filter(b => b.userId === 'user-001')
    : bookings;

  const processAutoCompleted = bookings.map(b => {
    if (b.status === 'confirmed') {
      const endTime = new Date(b.endTime).getTime();
      if (Date.now() > endTime + 3600000) {
        return { ...b, status: 'completed' as BookingStatus };
      }
    }
    return b;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display">
            会议宴会厅预约
          </h1>
          <p className="text-primary-500 dark:text-primary-400 mt-1">
            浏览会议室，选择时段，轻松预约
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={myBookingsTab ? 'outline' : 'primary'}
            onClick={() => setMyBookingsTab(false)}
            leftIcon={<Building2 className="w-4 h-4" />}
          >
            会议室列表
          </Button>
          <Button
            variant={myBookingsTab ? 'primary' : 'outline'}
            onClick={() => setMyBookingsTab(true)}
            leftIcon={<Calendar className="w-4 h-4" />}
          >
            我的预约
          </Button>
        </div>
      </div>

      {!myBookingsTab ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="可用会议室"
              value={meetingRooms.filter(r => r.isAvailable).length}
              suffix="间"
              icon={<Building2 className="w-6 h-6" />}
              color="primary"
            />
            <StatCard
              title="本周预约"
              value={bookings.filter(b => dayjs(b.startTime).isSame(dayjs(), 'week')).length}
              suffix="次"
              icon={<Calendar className="w-6 h-6" />}
              color="success"
            />
            <StatCard
              title="进行中会议"
              value={bookings.filter(b => b.status === 'confirmed' || b.status === 'checked-in').length}
              suffix="场"
              icon={<Users className="w-6 h-6" />}
              color="warning"
            />
            <StatCard
              title="容纳人数总计"
              value={meetingRooms.reduce((sum, r) => sum + r.capacity, 0)}
              suffix="人"
              icon={<Users className="w-6 h-6" />}
              color="secondary"
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>会议室列表</CardTitle>
                  <CardDescription>选择会议室查看可用时段</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    placeholder="搜索会议室..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    showSearchIcon
                    wrapperClassName="sm:w-64"
                  />
                  <Select
                    placeholder="最小容纳人数"
                    value={capacityFilter}
                    onChange={(e) => setCapacityFilter(e.target.value)}
                    options={[
                      { value: '5', label: '5人以上' },
                      { value: '10', label: '10人以上' },
                      { value: '20', label: '20人以上' },
                      { value: '50', label: '50人以上' },
                    ]}
                    wrapperClassName="sm:w-48"
                    clearable
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredRooms.map(room => (
                  <Card
                    key={room.id}
                    hoverable
                    variant={selectedRoom?.id === room.id ? 'elevated' : 'default'}
                    className={cn(
                      'overflow-hidden transition-all',
                      selectedRoom?.id === room.id && 'ring-2 ring-gold-400 ring-offset-2'
                    )}
                    onClick={() => {
                      setSelectedRoom(room);
                      setSelectedSlots([]);
                    }}
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={room.images[0]}
                        alt={room.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                      <div className="absolute top-3 left-3">
                        <Badge variant="gold" size="lg">
                          {room.hourlyRate}元/小时
                        </Badge>
                      </div>
                      <div className="absolute top-3 right-3">
                        <Badge variant={room.isAvailable ? 'success' : 'danger'} size="md" dot pulse={room.isAvailable}>
                          {room.isAvailable ? '可预约' : '暂停使用'}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="text-xl font-bold text-primary-900 dark:text-white">
                          {room.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-primary-500">
                          <MapPin className="w-4 h-4" />
                          <span>{room.building} {room.floor}F</span>
                          <span className="mx-2">·</span>
                          <Users className="w-4 h-4" />
                          <span>容纳{room.capacity}人</span>
                        </div>
                      </div>
                      <p className="text-sm text-primary-600 dark:text-primary-300 line-clamp-2">
                        {room.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {room.amenities.slice(0, 5).map(amenity => (
                          <Badge key={amenity} variant="outline" size="sm">
                            {amenity}
                          </Badge>
                        ))}
                        {room.amenities.length > 5 && (
                          <Badge variant="outline" size="sm">
                            +{room.amenities.length - 5}项
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-sm">
                        <div className="p-2 bg-primary-50 dark:bg-primary-800/30 rounded-lg">
                          <Wifi className="w-4 h-4 mx-auto text-primary-500 mb-1" />
                          <span className="text-xs text-primary-600 dark:text-primary-300">WiFi</span>
                        </div>
                        <div className="p-2 bg-primary-50 dark:bg-primary-800/30 rounded-lg">
                          <Projector className="w-4 h-4 mx-auto text-primary-500 mb-1" />
                          <span className="text-xs text-primary-600 dark:text-primary-300">投影</span>
                        </div>
                        <div className="p-2 bg-primary-50 dark:bg-primary-800/30 rounded-lg">
                          <Coffee className="w-4 h-4 mx-auto text-primary-500 mb-1" />
                          <span className="text-xs text-primary-600 dark:text-primary-300">茶歇</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {selectedRoom && (
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle>{selectedRoom.name} - 时段选择</CardTitle>
                    <CardDescription>
                      选择日期和时段，绿色空闲，橙色已预订
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedDate(prev => prev.subtract(1, 'day'))}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <DatePicker
                      value={selectedDate}
                      onChange={(d) => d && setSelectedDate(d)}
                      minDate={dayjs()}
                      wrapperClassName="w-48"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedDate(prev => prev.add(1, 'day'))}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-emerald-500" />
                    <span className="text-sm text-primary-600 dark:text-primary-300">空闲可预约</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-orange-400" />
                    <span className="text-sm text-primary-600 dark:text-primary-300">已预订</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-gold-500" />
                    <span className="text-sm text-primary-600 dark:text-primary-300">已选择</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-14 gap-2">
                  {timeSlots.map(slot => {
                    const status = getSlotStatus(selectedRoom, slot);
                    const isSelected = selectedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        onClick={() => toggleSlot(slot)}
                        disabled={status === 'booked'}
                        className={cn(
                          'py-3 px-2 rounded-xl text-sm font-medium transition-all duration-200 border-2',
                          status === 'booked'
                            ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800 cursor-not-allowed opacity-70'
                            : isSelected
                            ? 'bg-gold-500 text-white border-gold-400 shadow-lg shadow-gold-500/30 scale-105'
                            : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 hover:scale-105'
                        )}
                      >
                        <div>{slot}</div>
                        <div className="text-xs opacity-75 mt-0.5">
                          {selectedRoom.hourlyRate}元
                        </div>
                      </button>
                    );
                  })}
                </div>
                {selectedSlots.length > 0 && (
                  <div className="mt-6 p-4 bg-gold-50 dark:bg-gold-900/20 rounded-xl border border-gold-200 dark:border-gold-800">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <p className="font-semibold text-primary-900 dark:text-white">
                          已选择 {selectedSlots.length} 个时段
                        </p>
                        <p className="text-sm text-primary-600 dark:text-primary-300 mt-1">
                          {selectedSlots.sort().join('、')}
                        </p>
                        <p className="text-gold-700 dark:text-gold-400 font-bold mt-2">
                          预计费用: ¥{selectedRoom.hourlyRate * selectedSlots.length}
                        </p>
                      </div>
                      <Button
                        size="lg"
                        leftIcon={<Plus className="w-5 h-5" />}
                        onClick={() => {
                          setError(null);
                          setIsBookingModalOpen(true);
                        }}
                        disabled={hasContinuousConflict()}
                      >
                        确认预约
                      </Button>
                    </div>
                    {hasContinuousConflict() && (
                      <Alert variant="error" title="时段冲突" className="mt-4" />
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>我的预约列表</CardTitle>
            <CardDescription>查看和管理您的会议预约</CardDescription>
          </CardHeader>
          <CardContent>
            {displayBookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-primary-300 mb-4" />
                <p className="text-primary-500 dark:text-primary-400">暂无预约记录</p>
              </div>
            ) : (
              <div className="space-y-4">
                {processAutoCompleted.map(booking => {
                  const room = meetingRooms.find(r => r.id === booking.meetingRoomId);
                  return (
                    <Card key={booking.id} variant="glass">
                      <CardContent className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-bold text-primary-900 dark:text-white">
                                {booking.title}
                              </h3>
                              <Badge {...statusConfig[booking.status]} size="md">
                                {statusConfig[booking.status].label}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Building2 className="w-4 h-4 text-gold-500" />
                                <span>{room?.name || '未知会议室'}</span>
                              </div>
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Calendar className="w-4 h-4 text-gold-500" />
                                <span>{dayjs(booking.startTime).format('YYYY-MM-DD')}</span>
                              </div>
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Clock className="w-4 h-4 text-gold-500" />
                                <span>
                                  {dayjs(booking.startTime).format('HH:mm')} - {dayjs(booking.endTime).format('HH:mm')}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Users className="w-4 h-4 text-gold-500" />
                                <span>{booking.attendeeCount}人</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-2 text-sm">
                              <Phone className="w-4 h-4 text-primary-400" />
                              <span className="text-primary-500 dark:text-primary-400">{booking.organizerPhone}</span>
                              <span className="mx-2 text-primary-300">|</span>
                              <span className="font-semibold text-gold-700 dark:text-gold-400">
                                ¥{booking.totalPrice}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(booking.status === 'pending' || booking.status === 'confirmed') && (
                              <ConfirmModal
                                isOpen={false}
                                onClose={() => {}}
                                onConfirm={() => handleCancelBooking(booking.id)}
                                title="取消预约"
                                confirmText="确认取消"
                                confirmVariant="danger"
                              >
                                <p>确定要取消此会议预约吗？</p>
                              </ConfirmModal>
                            )}
                            {booking.status === 'confirmed' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCancelBooking(booking.id)}
                                leftIcon={<X className="w-4 h-4" />}
                              >
                                取消预约
                              </Button>
                            )}
                            {booking.status === 'checked-in' && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleCheckout(booking.id)}
                                leftIcon={<Check className="w-4 h-4" />}
                              >
                                签退
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        title="确认预约信息"
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setIsBookingModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateBooking}
              isLoading={isSubmitting}
              leftIcon={<Check className="w-4 h-4" />}
            >
              提交预约
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {error && (
            <Alert variant="error" title={error} dismissible />
          )}
          <div className="p-4 bg-primary-50 dark:bg-primary-800/30 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-primary-600 dark:text-primary-300">会议室</span>
              <span className="font-semibold text-primary-900 dark:text-white">{selectedRoom?.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-primary-600 dark:text-primary-300">日期</span>
              <span className="font-semibold text-primary-900 dark:text-white">{selectedDate.format('YYYY-MM-DD')}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-primary-600 dark:text-primary-300">时段</span>
              <span className="font-semibold text-primary-900 dark:text-white">
                {selectedSlots.sort().join('、')}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-primary-200 dark:border-primary-700">
              <span className="text-primary-600 dark:text-primary-300">预计费用</span>
              <span className="text-xl font-bold text-gold-700 dark:text-gold-400">
                ¥{selectedRoom ? selectedRoom.hourlyRate * selectedSlots.length : 0}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="会议主题"
              placeholder="请输入会议主题"
              value={bookingForm.title}
              onChange={(e) => setBookingForm(prev => ({ ...prev, title: e.target.value }))}
              required
            />
            <Input
              label="参会人数"
              type="number"
              min={1}
              max={selectedRoom?.capacity}
              value={String(bookingForm.attendeeCount)}
              onChange={(e) => setBookingForm(prev => ({ ...prev, attendeeCount: parseInt(e.target.value) || 1 }))}
              required
            />
            <Input
              label="联系电话"
              placeholder="请输入联系电话"
              value={bookingForm.organizerPhone}
              onChange={(e) => setBookingForm(prev => ({ ...prev, organizerPhone: e.target.value }))}
              required
            />
            <Input
              label="电子邮箱"
              type="email"
              placeholder="请输入邮箱（选填）"
              value={bookingForm.organizerEmail}
              onChange={(e) => setBookingForm(prev => ({ ...prev, organizerEmail: e.target.value }))}
            />
          </div>
          <Input
            label="特殊要求"
            placeholder="如有特殊要求请在此说明（选填）"
            value={bookingForm.specialRequests}
            onChange={(e) => setBookingForm(prev => ({ ...prev, specialRequests: e.target.value }))}
          />
        </div>
      </Modal>
    </div>
  );
}
