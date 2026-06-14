import { useState, useEffect } from 'react';
import {
  Heart,
  Waves,
  Dumbbell,
  Sparkles,
  Flower2,
  Users,
  Clock,
  Calendar,
  Phone,
  Check,
  X,
  AlertTriangle,
  Star,
  ChevronLeft,
  ChevronRight,
  Ban,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { DatePicker } from '@/components/ui/DatePicker';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { StatCard } from '@/components/ui/StatCard';
import { useBookingStore } from '@/store/useBookingStore';
import { mockService } from '@/mock/mock.service';
import { cn } from '@/lib/utils';
import type { WellnessFacility, WellnessBooking, BookingStatus, TimeSlot, FacilityType } from '@/types';

const facilityIcons: Record<FacilityType, React.ElementType> = {
  pool: Waves,
  gym: Dumbbell,
  spa: Sparkles,
  yoga: Flower2,
  sauna: Heart,
  tennis: Heart,
  golf: Heart,
};

const facilityTabs: { type: FacilityType; label: string; icon: React.ElementType }[] = [
  { type: 'pool', label: '室内泳池', icon: Waves },
  { type: 'gym', label: '健身房', icon: Dumbbell },
  { type: 'spa', label: 'SPA水疗', icon: Sparkles },
  { type: 'yoga', label: '瑜伽室', icon: Flower2 },
];

const statusConfig: Record<BookingStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'outline' }> = {
  pending: { label: '待确认', variant: 'warning' },
  confirmed: { label: '已确认', variant: 'success' },
  'checked-in': { label: '使用中', variant: 'info' },
  'checked-out': { label: '已完成', variant: 'default' },
  completed: { label: '已完成', variant: 'default' },
  cancelled: { label: '已取消', variant: 'danger' },
  'no-show': { label: '未到店', variant: 'danger' },
  no_show: { label: '未到店(No-Show)', variant: 'danger' },
  locked: { label: '锁定中', variant: 'gold' },
};

export default function Wellness() {
  const [facilities, setFacilities] = useState<WellnessFacility[]>([]);
  const [bookings, setBookings] = useState<WellnessBooking[]>([]);
  const [activeTab, setActiveTab] = useState<FacilityType>('pool');
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<WellnessFacility | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isFrozenModalOpen, setIsFrozenModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    guestName: '',
    guestPhone: '',
    attendeeCount: 1,
    activityName: '',
    specialRequests: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userViolation, setUserViolation] = useState<{ noShowCount: number; isFrozen: boolean; frozenUntil?: string } | null>(null);
  const [isHistoryTab, setIsHistoryTab] = useState(false);
  const [recommendedSlots, setRecommendedSlots] = useState<TimeSlot[]>([]);

  const fetchWellnessFacilities = useBookingStore(state => state.fetchWellnessFacilities);
  const fetchAvailableTimeSlots = useBookingStore(state => state.fetchAvailableTimeSlots);
  const fetchUserViolation = useBookingStore(state => state.fetchUserViolation);
  const checkUserFrozen = useBookingStore(state => state.checkUserFrozen);
  const recommendWellnessSlots = useBookingStore(state => state.recommendWellnessSlots);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const activeFacilities = facilities.filter(f => f.type === activeTab);
    if (activeFacilities.length > 0) {
      setSelectedFacility(activeFacilities[0]);
      loadTimeSlots(activeFacilities[0].id);
      loadRecommendedSlots(activeFacilities[0].id);
    }
  }, [activeTab, facilities, selectedDate]);

  useEffect(() => {
    checkUserFrozenStatus();
  }, []);

  const loadData = async () => {
    setFacilities(mockService.getWellnessFacilities());
    const result = mockService.getWellnessBookings(undefined, 1, 100);
    setBookings(result.items);
    await fetchWellnessFacilities();
  };

  const loadTimeSlots = async (facilityId: string) => {
    await fetchAvailableTimeSlots(facilityId, selectedDate.toDate());
    const slots = await mockService.getAvailableTimeSlots(facilityId, selectedDate.toDate());
    setTimeSlots(slots);
  };

  const loadRecommendedSlots = async (facilityId: string) => {
    try {
      const recs = await recommendWellnessSlots(facilityId, selectedDate.toDate());
      setRecommendedSlots(recs);
    } catch {
      setRecommendedSlots([]);
    }
  };

  const checkUserFrozenStatus = async () => {
    try {
      const result = await checkUserFrozen('user-001');
      setUserViolation({
        noShowCount: result.noShowCount,
        isFrozen: result.isFrozen,
        frozenUntil: result.frozenUntil ? result.frozenUntil.toISOString() : undefined,
      });
      if (result.isFrozen) {
        setIsFrozenModalOpen(true);
      }
      await fetchUserViolation('user-001');
    } catch {
      setUserViolation({ noShowCount: 0, isFrozen: false });
    }
  };

  const activeFacilities = facilities.filter(f => f.type === activeTab);

  const handleSelectFacility = (facility: WellnessFacility) => {
    if (userViolation?.isFrozen) {
      setIsFrozenModalOpen(true);
      return;
    }
    setSelectedFacility(facility);
    setSelectedSlot(null);
    loadTimeSlots(facility.id);
    loadRecommendedSlots(facility.id);
  };

  const handleSelectSlot = (slot: TimeSlot) => {
    if (slot.currentCapacity <= 0) return;
    if (userViolation?.isFrozen) {
      setIsFrozenModalOpen(true);
      return;
    }
    setSelectedSlot(slot);
  };

  const handleCreateBooking = async () => {
    if (!selectedFacility || !selectedSlot) {
      setError('请选择设施和时段');
      return;
    }
    if (!bookingForm.guestName.trim()) {
      setError('请填写姓名');
      return;
    }
    if (!bookingForm.guestPhone.trim()) {
      setError('请填写联系电话');
      return;
    }

    setIsSubmitting(true);
    try {
      const dateStr = selectedDate.format('YYYY-MM-DD');
      const duration = 60;
      const totalPrice = selectedSlot.price;

      const newBooking = mockService.createWellnessBooking({
        facilityId: selectedFacility.id,
        bookingNumber: `WB${dayjs().format('YYYYMMDDHHmmss')}`,
        userId: 'user-001',
        guestName: bookingForm.guestName,
        guestPhone: bookingForm.guestPhone,
        type: 'hourly',
        activityName: bookingForm.activityName || undefined,
        startTime: `${dateStr}T${selectedSlot.startTime}:00.000Z`,
        endTime: `${dateStr}T${selectedSlot.endTime}:00.000Z`,
        duration,
        attendeeCount: bookingForm.attendeeCount,
        totalPrice,
        paidAmount: 0,
        status: 'confirmed',
        paymentMethod: 'card',
        specialRequests: bookingForm.specialRequests || undefined,
      });

      setBookings(prev => [newBooking, ...prev]);
      setIsBookingModalOpen(false);
      setSelectedSlot(null);
      setBookingForm({ guestName: '', guestPhone: '', attendeeCount: 1, activityName: '', specialRequests: '' });
      setError(null);
      loadTimeSlots(selectedFacility.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建预约失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    const result = mockService.getWellnessBookings(undefined, 1, 100);
    const updated = result.items.map(b =>
      b.id === bookingId ? { ...b, status: 'cancelled' as BookingStatus } : b
    );
    setBookings(updated);
  };

  const handleMarkNoShow = async (booking: WellnessBooking) => {
    try {
      const result = mockService.getWellnessBookings(undefined, 1, 100);
      const updated = result.items.map(b =>
        b.id === booking.id ? { ...b, status: 'no_show' as BookingStatus } : b
      );
      setBookings(updated);
      await mockService.addNoShow(booking.userId);
      await checkUserFrozenStatus();
    } catch {
      // ignore
    }
  };

  const getCapacityPercent = (slot: TimeSlot) => {
    if (slot.maxCapacity === 0) return 0;
    return Math.round(((slot.maxCapacity - slot.currentCapacity) / slot.maxCapacity) * 100);
  };

  const isSlotRecommended = (slot: TimeSlot) => {
    return recommendedSlots.some(r => r.startTime === slot.startTime);
  };

  const displayBookings = isHistoryTab
    ? bookings.filter(b => b.userId === 'user-001')
    : bookings;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display">
            康体设施预约
          </h1>
          <p className="text-primary-500 dark:text-primary-400 mt-1">
            预约泳池、健身房、SPA、瑜伽等设施
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={!isHistoryTab ? 'primary' : 'outline'}
            onClick={() => setIsHistoryTab(false)}
            leftIcon={<Heart className="w-4 h-4" />}
          >
            设施预约
          </Button>
          <Button
            variant={isHistoryTab ? 'primary' : 'outline'}
            onClick={() => setIsHistoryTab(true)}
            leftIcon={<Calendar className="w-4 h-4" />}
          >
            预约记录
          </Button>
        </div>
      </div>

      {userViolation && userViolation.noShowCount > 0 && (
        <Alert
          variant={userViolation.isFrozen ? 'error' : 'warning'}
          title={userViolation.isFrozen ? '账户已冻结' : '违约提醒'}
          description={
            userViolation.isFrozen
              ? `由于累计${userViolation.noShowCount}次未到店，您的账户已被冻结一周。解冻时间：${dayjs(userViolation.frozenUntil).format('YYYY-MM-DD HH:mm')}`
              : `您已有 ${userViolation.noShowCount} 次未到店记录，累计 3 次将冻结账户一周`
          }
          dismissible
        />
      )}

      {!isHistoryTab ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="可用设施"
              value={facilities.filter(f => f.isAvailable).length}
              suffix="项"
              icon={<Heart className="w-6 h-6" />}
              color="primary"
            />
            <StatCard
              title="今日预约"
              value={bookings.filter(b => dayjs(b.startTime).isSame(dayjs(), 'day')).length}
              suffix="次"
              icon={<Calendar className="w-6 h-6" />}
              color="success"
            />
            <StatCard
              title="累计服务"
              value={bookings.filter(b => b.status === 'completed' || b.status === 'checked-out').length}
              suffix="次"
              icon={<Check className="w-6 h-6" />}
              color="secondary"
            />
            <StatCard
              title="总容量"
              value={facilities.reduce((sum, f) => sum + f.capacity, 0)}
              suffix="人"
              icon={<Users className="w-6 h-6" />}
              color="warning"
            />
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-2">
                {facilityTabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <Button
                      key={tab.type}
                      variant={activeTab === tab.type ? 'primary' : 'outline'}
                      onClick={() => setActiveTab(tab.type)}
                      leftIcon={<Icon className="w-4 h-4" />}
                    >
                      {tab.label}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {activeFacilities.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 space-y-4">
                <h3 className="text-lg font-semibold text-primary-900 dark:text-white">选择设施</h3>
                {activeFacilities.map(facility => {
                  const Icon = facilityIcons[facility.type];
                  return (
                    <Card
                      key={facility.id}
                      hoverable
                      variant={selectedFacility?.id === facility.id ? 'elevated' : 'default'}
                      className={cn(
                        'transition-all',
                        selectedFacility?.id === facility.id && 'ring-2 ring-gold-400 ring-offset-2'
                      )}
                      onClick={() => handleSelectFacility(facility)}
                    >
                      <CardContent className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-3 bg-gradient-to-br from-gold-500 to-gold-600 rounded-xl shadow-lg shadow-gold-500/20">
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-primary-900 dark:text-white">{facility.name}</h4>
                              <div className="flex items-center gap-1 mt-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={cn(
                                      'w-3 h-3',
                                      i < Math.floor(facility.rating)
                                        ? 'text-gold-500 fill-gold-500'
                                        : 'text-primary-300'
                                    )}
                                  />
                                ))}
                                <span className="text-xs text-primary-500 ml-1">({facility.reviewCount})</span>
                              </div>
                            </div>
                          </div>
                          <Badge variant="gold" size="md">
                            ¥{facility.hourlyRate || facility.pricePerHour}/小时
                          </Badge>
                        </div>
                        <p className="text-sm text-primary-600 dark:text-primary-300 line-clamp-2">
                          {facility.description}
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                            <Clock className="w-4 h-4 text-gold-500" />
                            <span>{facility.openingTime}-{facility.closingTime}</span>
                          </div>
                          <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                            <Users className="w-4 h-4 text-gold-500" />
                            <span>最多{facility.capacity}人</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <CardTitle>{selectedFacility?.name || '时段选择'}</CardTitle>
                        <CardDescription>
                          客流少的时段优先推荐，选择合适的时间段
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
                  <CardContent className="space-y-6">
                    {recommendedSlots.length > 0 && (
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-semibold text-emerald-800 dark:text-emerald-200">推荐时段（客流较少）</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {recommendedSlots.slice(0, 5).map((slot, idx) => (
                            <Badge key={idx} variant="success" size="lg">
                              {slot.startTime}-{slot.endTime} · 剩余{slot.currentCapacity}位
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {timeSlots.length === 0 ? (
                      <div className="text-center py-12">
                        <Clock className="w-12 h-12 mx-auto text-primary-300 mb-3" />
                        <p className="text-primary-500">请先选择设施</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {timeSlots.map((slot, index) => {
                          const percent = getCapacityPercent(slot);
                          const isFull = slot.currentCapacity <= 0;
                          const isRec = isSlotRecommended(slot);
                          const isSelected = selectedSlot?.startTime === slot.startTime;
                          return (
                            <div
                              key={index}
                              onClick={() => !isFull && handleSelectSlot(slot)}
                              className={cn(
                                'p-4 rounded-xl border-2 transition-all cursor-pointer',
                                isFull
                                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 opacity-60 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-gold-50 dark:bg-gold-900/20 border-gold-400 shadow-lg shadow-gold-500/20'
                                  : isRec
                                  ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700 hover:border-emerald-400'
                                  : 'bg-white dark:bg-primary-900 border-primary-200 dark:border-primary-700 hover:border-primary-300'
                              )}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                  <span className="text-lg font-bold text-primary-900 dark:text-white">
                                    {slot.startTime} - {slot.endTime}
                                  </span>
                                  {isRec && (
                                    <Badge variant="success" size="sm" dot pulse>
                                      推荐
                                    </Badge>
                                  )}
                                  {isFull && (
                                    <Badge variant="danger" size="sm">
                                      已满
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-right">
                                  <span className="font-bold text-gold-700 dark:text-gold-400">¥{slot.price}</span>
                                  <span className="text-xs text-primary-500 ml-1">/小时</span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex-1">
                                  <div className="flex justify-between text-xs text-primary-600 dark:text-primary-300 mb-1">
                                    <span>已预约 {percent}%</span>
                                    <span>剩余 {slot.currentCapacity}/{slot.maxCapacity} 位</span>
                                  </div>
                                  <div className="w-full h-2 bg-primary-100 dark:bg-primary-800 rounded-full overflow-hidden">
                                    <div
                                      className={cn(
                                        'h-full rounded-full transition-all',
                                        percent >= 90 ? 'bg-red-500' :
                                        percent >= 70 ? 'bg-amber-500' :
                                        isRec ? 'bg-emerald-500' : 'bg-gold-500'
                                      )}
                                      style={{ width: `${percent}%` }}
                                    />
                                  </div>
                                </div>
                                {!isFull && (
                                  <Button
                                    size="sm"
                                    variant={isSelected ? 'primary' : 'outline'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectSlot(slot);
                                    }}
                                  >
                                    {isSelected ? '已选' : '选择'}
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {selectedSlot && (
                      <div className="p-4 bg-gold-50 dark:bg-gold-900/20 rounded-xl border border-gold-200 dark:border-gold-800">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div>
                            <p className="font-semibold text-primary-900 dark:text-white">
                              已选择: {selectedSlot.startTime} - {selectedSlot.endTime}
                            </p>
                            <p className="text-sm text-primary-600 dark:text-primary-300 mt-1">
                              剩余 {selectedSlot.currentCapacity} 位
                            </p>
                            <p className="text-gold-700 dark:text-gold-400 font-bold mt-2">
                              费用: ¥{selectedSlot.price}
                            </p>
                          </div>
                          <Button
                            size="lg"
                            onClick={() => {
                              setError(null);
                              setIsBookingModalOpen(true);
                            }}
                            leftIcon={<Check className="w-5 h-5" />}
                          >
                            立即预约
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>预约记录</CardTitle>
            <CardDescription>查看所有康体设施预约记录</CardDescription>
          </CardHeader>
          <CardContent>
            {displayBookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-primary-300 mb-4" />
                <p className="text-primary-500 dark:text-primary-400">暂无预约记录</p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayBookings.map(booking => {
                  const facility = facilities.find(f => f.id === booking.facilityId);
                  const Icon = facility ? facilityIcons[facility.type] : Heart;
                  return (
                    <Card
                      key={booking.id}
                      variant="glass"
                      className={cn(
                        booking.status === 'no_show' && 'border-l-4 border-l-red-500'
                      )}
                    >
                      <CardContent className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 bg-gradient-to-br from-gold-500 to-gold-600 rounded-lg">
                                <Icon className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <h3 className="font-bold text-primary-900 dark:text-white">
                                  {facility?.name || '未知设施'}
                                  {booking.activityName && ` · ${booking.activityName}`}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                  <Badge {...statusConfig[booking.status]} size="md">
                                    {statusConfig[booking.status].label}
                                  </Badge>
                                  {booking.status === 'no_show' && (
                                    <Badge variant="danger" size="md" dot pulse>
                                      No-Show标记
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm mt-3">
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Calendar className="w-4 h-4 text-gold-500" />
                                <span>{dayjs(booking.startTime).format('YYYY-MM-DD')}</span>
                              </div>
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Clock className="w-4 h-4 text-gold-500" />
                                <span>{dayjs(booking.startTime).format('HH:mm')} - {dayjs(booking.endTime).format('HH:mm')}</span>
                              </div>
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Users className="w-4 h-4 text-gold-500" />
                                <span>{booking.attendeeCount}人</span>
                              </div>
                              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                <Phone className="w-4 h-4 text-gold-500" />
                                <span>{booking.guestPhone}</span>
                              </div>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-sm text-primary-500">{booking.guestName}</span>
                              <span className="font-bold text-gold-700 dark:text-gold-400">¥{booking.totalPrice}</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(booking.status === 'pending' || booking.status === 'confirmed') && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCancelBooking(booking.id)}
                                leftIcon={<X className="w-4 h-4" />}
                              >
                                取消
                              </Button>
                            )}
                            {(booking.status === 'confirmed') && dayjs(booking.startTime).isBefore(dayjs()) && (
                              <ConfirmModal
                                isOpen={false}
                                onClose={() => {}}
                                onConfirm={() => handleMarkNoShow(booking)}
                                title="标记未到店"
                                confirmText="确认标记"
                                confirmVariant="danger"
                              >
                                <p>确定将此预约标记为未到店吗？这将影响用户的信用记录。</p>
                              </ConfirmModal>
                            )}
                            {booking.status === 'confirmed' && dayjs(booking.startTime).isBefore(dayjs()) && (
                              <Button
                                variant="warning"
                                size="sm"
                                onClick={() => handleMarkNoShow(booking)}
                                leftIcon={<Ban className="w-4 h-4" />}
                              >
                                标记No-Show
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
              <span className="text-primary-600 dark:text-primary-300">设施</span>
              <span className="font-semibold text-primary-900 dark:text-white">{selectedFacility?.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-primary-600 dark:text-primary-300">日期</span>
              <span className="font-semibold text-primary-900 dark:text-white">{selectedDate.format('YYYY-MM-DD')}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-primary-600 dark:text-primary-300">时段</span>
              <span className="font-semibold text-primary-900 dark:text-white">
                {selectedSlot?.startTime} - {selectedSlot?.endTime}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-primary-200 dark:border-primary-700">
              <span className="text-primary-600 dark:text-primary-300">预计费用</span>
              <span className="text-xl font-bold text-gold-700 dark:text-gold-400">
                ¥{selectedSlot?.price || 0}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="姓名"
              placeholder="请输入姓名"
              value={bookingForm.guestName}
              onChange={(e) => setBookingForm(prev => ({ ...prev, guestName: e.target.value }))}
              required
            />
            <Input
              label="联系电话"
              placeholder="请输入联系电话"
              value={bookingForm.guestPhone}
              onChange={(e) => setBookingForm(prev => ({ ...prev, guestPhone: e.target.value }))}
              required
            />
            <Input
              label="人数"
              type="number"
              min={1}
              max={selectedFacility?.capacity}
              value={String(bookingForm.attendeeCount)}
              onChange={(e) => setBookingForm(prev => ({ ...prev, attendeeCount: parseInt(e.target.value) || 1 }))}
              required
            />
            <Input
              label="项目名称（选填）"
              placeholder="如：流瑜伽、泰式按摩"
              value={bookingForm.activityName}
              onChange={(e) => setBookingForm(prev => ({ ...prev, activityName: e.target.value }))}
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

      <Modal
        isOpen={isFrozenModalOpen}
        onClose={() => setIsFrozenModalOpen(false)}
        title="账户已冻结"
        size="md"
        footer={
          <div className="flex justify-end">
            <Button variant="primary" onClick={() => setIsFrozenModalOpen(false)}>
              我知道了
            </Button>
          </div>
        }
      >
        <div className="text-center py-6 space-y-4">
          <div className="w-20 h-20 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
            <Ban className="w-10 h-10 text-red-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-primary-900 dark:text-white mb-2">
              预约功能已暂停
            </h3>
            <p className="text-primary-600 dark:text-primary-300">
              由于您累计 <span className="font-bold text-red-500">{userViolation?.noShowCount || 3}</span> 次未到店，
              根据规则您的账户已被冻结 <span className="font-bold text-red-500">一周</span>。
            </p>
            {userViolation?.frozenUntil && (
              <p className="text-sm text-primary-500 mt-2">
                解冻时间：{dayjs(userViolation.frozenUntil).format('YYYY年MM月DD日 HH:mm')}
              </p>
            )}
            <p className="text-sm text-primary-500 mt-4">
              如有疑问，请联系客服处理。
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
