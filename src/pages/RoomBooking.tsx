import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Calendar,
  Users,
  Search,
  Star,
  Maximize2,
  BedDouble,
  Wifi,
  Coffee,
  Bath,
  Tv,
  CreditCard,
  Lock,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Ban,
  UserCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  DollarSign,
  ArrowRight,
  ListChecks,
  Hotel,
} from 'lucide-react';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { useRoomStore } from '@/store/useRoomStore';
import {
  useBookingStore,
  useLockCountdown,
  getFormattedCountdown,
} from '@/store/useBookingStore';
import type { RoomType, RoomTypeRecommendation, Booking, BookingStatus } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { DatePicker } from '@/components/ui/DatePicker';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { MiniTimer, CountdownTimer } from '@/components/ui/CountdownTimer';
import { Loading } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';

const bedTypeLabels: Record<string, string> = {
  king: '特大床',
  twin: '双床',
  family: '家庭床',
};

const statusBadgeConfig: Record<BookingStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'default' | 'gold'; pulse?: boolean }> = {
  confirmed: { label: '已确认', variant: 'success' },
  locked: { label: '待支付', variant: 'warning', pulse: true },
  cancelled: { label: '已取消', variant: 'danger' },
  expired: { label: '已释放', variant: 'default' },
  completed: { label: '已完成', variant: 'info' },
  'checked-in': { label: '已入住', variant: 'success' },
  'checked-out': { label: '已退房', variant: 'default' },
  pending: { label: '待处理', variant: 'warning' },
  'no-show': { label: '未入住', variant: 'danger' },
  no_show: { label: '未入住', variant: 'danger' },
};

function getStatusBadgeConfig(status: BookingStatus) {
  return statusBadgeConfig[status] || { label: status, variant: 'default' as const };
}

function renderStars(rating: number) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            'w-3.5 h-3.5',
            i < fullStars || (i === fullStars && halfStar)
              ? 'text-gold-500 fill-gold-500'
              : 'text-primary-200 dark:text-primary-700',
          )}
        />
      ))}
    </div>
  );
}

export default function RoomBooking() {
  const { user } = useAuthStore();
  const {
    recommendations,
    roomTypes,
    isLoading: roomLoading,
    fetchRoomTypes,
    getRecommendations,
  } = useRoomStore();

  const {
    bookings,
    lockCountdowns,
    isLoading: bookingLoading,
    fetchBookings,
    createBooking,
    confirmBooking,
    cancelBooking,
    startAllCountdowns,
    startSync,
    stopSync,
  } = useBookingStore();

  const [checkInDate, setCheckInDate] = useState<Dayjs | null>(dayjs().add(1, 'day'));
  const [checkOutDate, setCheckOutDate] = useState<Dayjs | null>(dayjs().add(2, 'day'));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [budgetMin, setBudgetMin] = useState(200);
  const [budgetMax, setBudgetMax] = useState(3000);
  const [budgetRange, setBudgetRange] = useState<[number, number]>([200, 3000]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedRecommendation, setSelectedRecommendation] = useState<RoomTypeRecommendation | null>(null);
  const [isLockModalOpen, setIsLockModalOpen] = useState(false);
  const [lockedBooking, setLockedBooking] = useState<Booking | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const [showMyBookings, setShowMyBookings] = useState(true);

  useEffect(() => {
    useRoomStore.getState().fetchRoomTypes();
    if (user) {
      useBookingStore.getState().fetchBookings(user.id, 'room');
    } else {
      useBookingStore.getState().fetchBookings(undefined, 'room');
    }
  }, [user]);

  useEffect(() => {
    useBookingStore.getState().startAllCountdowns();
    useBookingStore.getState().startSync();
    return () => {
      useBookingStore.getState().stopSync();
    };
  }, []);

  useEffect(() => {
    if (hasSearched && roomTypes.length > 0) {
      handleSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomTypes.length]);

  const nights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 0;
    return Math.max(0, checkOutDate.diff(checkInDate, 'day'));
  }, [checkInDate, checkOutDate]);

  const totalGuests = adults + children;

  const myBookings = useMemo(() => {
    let filtered = bookings.filter((b) => b.resourceType === 'room');
    if (user) {
      filtered = filtered.filter((b) => b.userId === user.id);
    }
    return filtered.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [bookings, user]);

  const handleBudgetChange = (type: 'min' | 'max', value: number) => {
    if (type === 'min') {
      setBudgetMin(value);
      setBudgetRange([Math.min(value, budgetRange[1]), budgetRange[1]]);
    } else {
      setBudgetMax(value);
      setBudgetRange([budgetRange[0], Math.max(value, budgetRange[0])]);
    }
  };

  const handleSearch = useCallback(async () => {
    if (!checkInDate || !checkOutDate || nights <= 0) {
      setBookingError('请选择有效的入住和离店日期');
      return;
    }
    if (totalGuests <= 0) {
      setBookingError('至少需要1位入住客人');
      return;
    }

    setBookingError(null);
    setIsSearching(true);
    setHasSearched(true);
    try {
      const budget = budgetRange[1] * nights;
      await getRecommendations(checkInDate.toDate(), checkOutDate.toDate(), {
        guests: totalGuests,
        budget,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '搜索失败';
      setBookingError(message);
    } finally {
      setIsSearching(false);
    }
  }, [checkInDate, checkOutDate, nights, totalGuests, budgetRange, getRecommendations]);

  const handleBook = async (rec: RoomTypeRecommendation) => {
    if (!checkInDate || !checkOutDate) return;
    setSelectedRecommendation(rec);
    setBookingError(null);
    setIsLockModalOpen(true);

    try {
      const roomType = rec.roomType;
      const totalPrice = roomType.basePrice * nights;
      const deposit = Math.floor(totalPrice * 0.3);
      const bookingNumber = `BK${dayjs().format('YYYYMMDDHHmmss')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

      const userId = user?.id || `guest-${Date.now()}`;
      const guestName = user ? `${user.lastName}${user.firstName}` : '体验用户';
      const guestPhone = user?.phone || '13800138000';

      const newBooking = await createBooking({
        bookingNumber,
        userId,
        guestName,
        guestPhone,
        guestEmail: user?.email,
        roomTypeId: roomType.id,
        resourceType: 'room',
        resourceId: roomType.id,
        name: `${roomType.name}预订`,
        startTime: checkInDate.toDate(),
        endTime: checkOutDate.toDate(),
        checkInDate: checkInDate.format('YYYY-MM-DD'),
        checkOutDate: checkOutDate.format('YYYY-MM-DD'),
        nights,
        adults,
        children,
        totalPrice,
        deposit,
        paidAmount: 0,
        source: 'online',
      });

      setLockedBooking(newBooking);
    } catch (error) {
      const message = error instanceof Error ? error.message : '创建预订失败';
      setBookingError(message);
      setTimeout(() => {
        setIsLockModalOpen(false);
        setLockedBooking(null);
      }, 1500);
    }
  };

  const handleConfirmPayment = async () => {
    if (!lockedBooking) return;
    setIsConfirming(true);
    try {
      const confirmed = await confirmBooking(lockedBooking.id);
      setLockedBooking(confirmed);
      setTimeout(() => {
        setIsLockModalOpen(false);
        setLockedBooking(null);
        setSelectedRecommendation(null);
      }, 1500);
    } catch (error) {
      const message = error instanceof Error ? error.message : '支付确认失败';
      setBookingError(message);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCancelLocked = async () => {
    if (!lockedBooking) return;
    setIsCancelling(true);
    try {
      const cancelled = await cancelBooking(lockedBooking.id, '用户主动取消');
      setLockedBooking(cancelled);
      setTimeout(() => {
        setIsLockModalOpen(false);
        setLockedBooking(null);
        setSelectedRecommendation(null);
      }, 1200);
    } catch (error) {
      const message = error instanceof Error ? error.message : '取消预订失败';
      setBookingError(message);
    } finally {
      setIsCancelling(false);
    }
  };

  const handleCloseLockModal = () => {
    if (lockedBooking && lockedBooking.status === 'locked') {
      setBookingError('请先确认支付或取消预订');
      return;
    }
    setIsLockModalOpen(false);
    setLockedBooking(null);
    setSelectedRecommendation(null);
    setBookingError(null);
  };

  if (roomLoading && roomTypes.length === 0) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loading size="lg" text="加载中..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-900 dark:text-white font-display flex items-center gap-2">
            <Hotel className="w-7 h-7 text-gold-500" />
            客房智能预订
          </h1>
          <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">
            AI 智能推荐，为您找到最合适的房间
          </p>
        </div>
      </div>

      <Card variant="gradient">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-500" />
            预订条件
          </CardTitle>
          <CardDescription>填写您的需求，我们为您智能推荐最合适的房型</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <DatePicker
              label="入住日期"
              value={checkInDate}
              onChange={setCheckInDate}
              minDate={dayjs()}
              placeholder="选择入住日期"
            />
            <DatePicker
              label="离店日期"
              value={checkOutDate}
              onChange={setCheckOutDate}
              minDate={checkInDate || dayjs()}
              placeholder="选择离店日期"
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="成人"
                value={String(adults)}
                onChange={(e) => setAdults(parseInt(e.target.value) || 0)}
                options={Array.from({ length: 6 }, (_, i) => ({
                  value: String(i + 1),
                  label: `${i + 1} 位`,
                }))}
              />
              <Select
                label="儿童"
                value={String(children)}
                onChange={(e) => setChildren(parseInt(e.target.value) || 0)}
                options={Array.from({ length: 5 }, (_, i) => ({
                  value: String(i),
                  label: `${i} 位`,
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-primary-700 dark:text-primary-300">
                预算范围
                <span className="ml-2 text-xs text-primary-500 dark:text-primary-400">
                  ¥{budgetRange[0]} - ¥{budgetRange[1]}/晚
                </span>
              </label>
              <div className="space-y-2 mt-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-primary-500 dark:text-primary-400 w-10 flex-shrink-0">¥200</span>
                  <input
                    type="range"
                    min={200}
                    max={3000}
                    step={100}
                    value={budgetRange[0]}
                    onChange={(e) => handleBudgetChange('min', parseInt(e.target.value))}
                    className="flex-1 h-2 bg-primary-200 dark:bg-primary-700 rounded-lg appearance-none cursor-pointer accent-gold-500"
                  />
                  <span className="text-xs text-primary-500 dark:text-primary-400 w-14 flex-shrink-0 text-right">¥{budgetRange[0]}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-primary-500 dark:text-primary-400 w-10 flex-shrink-0">¥200</span>
                  <input
                    type="range"
                    min={200}
                    max={3000}
                    step={100}
                    value={budgetRange[1]}
                    onChange={(e) => handleBudgetChange('max', parseInt(e.target.value))}
                    className="flex-1 h-2 bg-primary-200 dark:bg-primary-700 rounded-lg appearance-none cursor-pointer accent-gold-500"
                  />
                  <span className="text-xs text-primary-500 dark:text-primary-400 w-14 flex-shrink-0 text-right">¥{budgetRange[1]}</span>
                </div>
              </div>
            </div>
          </div>

          {bookingError && (
            <Alert variant="error" className="mt-4">
              {bookingError}
            </Alert>
          )}
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t border-primary-100 dark:border-primary-800 pt-4">
          <div className="flex items-center gap-4 text-sm">
            <Badge variant="info">共 {nights} 晚</Badge>
            <Badge variant="default">{totalGuests} 人入住</Badge>
            <span className="text-primary-600 dark:text-primary-400 flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              总预算约 ¥{budgetRange[0] * nights} - ¥{budgetRange[1] * nights}
            </span>
          </div>
          <Button
            variant="primary"
            size="lg"
            leftIcon={isSearching ? undefined : <Search className="w-4 h-4" />}
            rightIcon={!isSearching ? <ArrowRight className="w-4 h-4" /> : undefined}
            isLoading={isSearching}
            onClick={handleSearch}
          >
            {isSearching ? '智能匹配中...' : '搜索推荐房型'}
          </Button>
        </CardFooter>
      </Card>

      {hasSearched && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-primary-900 dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-gold-500" />
              为您推荐
              <Badge variant="gold" size="sm">
                {recommendations.length} 个结果
              </Badge>
            </h2>
          </div>

          {isSearching ? (
            <div className="h-64 flex items-center justify-center">
              <Loading size="lg" text="AI 智能匹配中..." />
            </div>
          ) : recommendations.length === 0 ? (
            <EmptyState
              icon={<Ban className="w-12 h-12" />}
              title="暂无符合条件的房型"
              description="尝试调整日期、人数或预算范围"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recommendations.map((rec) => (
                <RecommendationCard
                  key={rec.roomType.id}
                  recommendation={rec}
                  nights={nights}
                  onBook={() => handleBook(rec)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div
          className="flex items-center justify-between cursor-pointer select-none"
          onClick={() => setShowMyBookings(!showMyBookings)}
        >
          <h2 className="text-lg font-bold text-primary-900 dark:text-white flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-gold-500" />
            我的预订
            <Badge variant="default" size="sm">
              {myBookings.length}
            </Badge>
          </h2>
          <button className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors">
            {showMyBookings ? (
              <ChevronUp className="w-5 h-5 text-primary-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-primary-500" />
            )}
          </button>
        </div>

        {showMyBookings && (
          <Card variant="default">
            <CardContent className="p-0">
              {myBookings.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={<ListChecks className="w-10 h-10" />}
                    title="暂无预订记录"
                    description="搜索并选择您心仪的房型开始预订吧"
                  />
                </div>
              ) : (
                <div className="divide-y divide-primary-100 dark:divide-primary-800">
                  {myBookings.map((booking) => (
                    <BookingListItem key={booking.id} booking={booking} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Modal
        isOpen={isLockModalOpen}
        onClose={handleCloseLockModal}
        title={
          lockedBooking?.status === 'confirmed'
            ? '预订成功'
            : lockedBooking?.status === 'cancelled'
            ? '预订已取消'
            : selectedRecommendation
            ? `锁定 ${selectedRecommendation.roomType.name}`
            : '处理中'
        }
        description={
          lockedBooking
            ? `预订号: ${lockedBooking.bookingNumber}`
            : '正在为您锁定房源...'
        }
        size="lg"
        closeOnOverlayClick={!lockedBooking || lockedBooking.status !== 'locked'}
      >
        {!lockedBooking && !bookingError ? (
          <div className="py-8 flex flex-col items-center justify-center">
            <Loading size="lg" text="正在锁定房源，请稍候..." />
          </div>
        ) : lockedBooking?.status === 'confirmed' ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-primary-900 dark:text-white">
                预订确认成功！
              </h3>
              <p className="text-sm text-primary-500 dark:text-primary-400 mt-2">
                您的预订已确认，我们期待您的光临
              </p>
            </div>
            <div className="w-full max-w-md mt-4 p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-primary-500 dark:text-primary-400">房型</p>
                  <p className="font-medium text-primary-900 dark:text-white">
                    {selectedRecommendation?.roomType.name}
                  </p>
                </div>
                <div>
                  <p className="text-primary-500 dark:text-primary-400">总金额</p>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400 text-lg">
                    ¥{lockedBooking.totalPrice}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : lockedBooking?.status === 'cancelled' ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-primary-900 dark:text-white">
                预订已取消
              </h3>
              <p className="text-sm text-primary-500 dark:text-primary-400 mt-2">
                房源已释放回列表，您可以重新选择
              </p>
            </div>
          </div>
        ) : lockedBooking ? (
          <div className="space-y-6">
            <Alert
              variant="warning"
              className="text-sm"
            >
              房源已为您锁定，请在倒计时结束前完成支付，超时房源将自动释放
            </Alert>

            <CountdownTimerWrapper bookingId={lockedBooking.id} />

            <div className="grid grid-cols-2 gap-4 p-4 bg-primary-50 dark:bg-primary-900/50 rounded-xl">
              <div className="col-span-2">
                <p className="text-xs text-primary-500 dark:text-primary-400 mb-1">房型</p>
                <p className="font-semibold text-primary-900 dark:text-white">
                  {selectedRecommendation?.roomType.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-primary-500 dark:text-primary-400 mb-1">入住日期</p>
                <p className="text-sm font-medium text-primary-900 dark:text-white">
                  {lockedBooking.checkInDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-primary-500 dark:text-primary-400 mb-1">离店日期</p>
                <p className="text-sm font-medium text-primary-900 dark:text-white">
                  {lockedBooking.checkOutDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-primary-500 dark:text-primary-400 mb-1">入住人数</p>
                <p className="text-sm font-medium text-primary-900 dark:text-white">
                  {lockedBooking.adults} 成人 {lockedBooking.children > 0 ? `${lockedBooking.children} 儿童` : ''}
                </p>
              </div>
              <div>
                <p className="text-xs text-primary-500 dark:text-primary-400 mb-1">共</p>
                <p className="text-sm font-medium text-primary-900 dark:text-white">
                  {lockedBooking.nights} 晚
                </p>
              </div>
            </div>

            <div className="p-4 border-2 border-gold-200 dark:border-gold-800 rounded-xl bg-gradient-to-br from-gold-50 to-transparent dark:from-gold-900/20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-primary-600 dark:text-primary-400">房费</span>
                <span className="font-medium text-primary-900 dark:text-white">
                  ¥{lockedBooking.totalPrice}
                </span>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-primary-600 dark:text-primary-400">
                  已付定金
                </span>
                <span className="font-medium text-primary-900 dark:text-white">
                  ¥{lockedBooking.deposit}
                </span>
              </div>
              <div className="border-t border-gold-200 dark:border-gold-800 pt-3 flex items-center justify-between">
                <span className="font-semibold text-primary-900 dark:text-white">
                  待支付金额
                </span>
                <span className="text-2xl font-bold text-gold-600 dark:text-gold-400">
                  ¥{lockedBooking.totalPrice - lockedBooking.paidAmount}
                </span>
              </div>
            </div>

            {bookingError && (
              <Alert variant="error">
                {bookingError}
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="lg"
                isLoading={isCancelling}
                onClick={handleCancelLocked}
                disabled={isConfirming}
              >
                <XCircle className="w-4 h-4" />
                取消预订
              </Button>
              <Button
                variant="success"
                size="lg"
                isLoading={isConfirming}
                onClick={handleConfirmPayment}
                disabled={isCancelling}
                leftIcon={<CreditCard className="w-4 h-4" />}
              >
                确认支付
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

interface RecommendationCardProps {
  recommendation: RoomTypeRecommendation;
  nights: number;
  onBook: () => void;
}

function RecommendationCard({ recommendation, nights, onBook }: RecommendationCardProps) {
  const { roomType, score, reason } = recommendation;
  const totalPrice = roomType.basePrice * nights;
  const originalTotal = Math.round(roomType.basePrice * 1.15 * nights);

  const amenityIcons = (amenities: string[]) => {
    const icons: React.ReactNode[] = [];
    if (amenities.some((a) => a.includes('WiFi'))) {
      icons.push(<Wifi key="wifi" className="w-3.5 h-3.5" />);
    }
    if (amenities.some((a) => a.includes('电视'))) {
      icons.push(<Tv key="tv" className="w-3.5 h-3.5" />);
    }
    if (amenities.some((a) => a.includes('咖啡'))) {
      icons.push(<Coffee key="coffee" className="w-3.5 h-3.5" />);
    }
    if (amenities.some((a) => a.includes('浴') || a.includes('淋浴'))) {
      icons.push(<Bath key="bath" className="w-3.5 h-3.5" />);
    }
    return icons;
  };

  return (
    <Card variant="elevated" hoverable className="overflow-hidden group">
      <div className="relative">
        <div className="aspect-[16/10] bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-800 dark:to-primary-900 flex items-center justify-center overflow-hidden">
          {roomType.images?.[0] ? (
            <img
              src={roomType.images[0]}
              alt={roomType.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <BedDouble className="w-16 h-16 text-primary-300 dark:text-primary-600" />
          )}
        </div>
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="gold" size="sm" className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            匹配度 {Math.round(score)}%
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <div className="flex items-center gap-1 px-2 py-1 bg-white/90 dark:bg-primary-900/90 backdrop-blur-sm rounded-full">
            {renderStars(roomType.rating)}
            <span className="text-xs font-medium text-primary-700 dark:text-primary-300 ml-1">
              {roomType.rating}
            </span>
          </div>
        </div>
      </div>

      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-primary-900 dark:text-white text-lg">
            {roomType.name}
          </h3>
          <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5 line-clamp-1">
            {roomType.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-primary-600 dark:text-primary-400">
          <span className="flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5" />
            {roomType.area}㎡
          </span>
          <span className="flex items-center gap-1">
            <BedDouble className="w-3.5 h-3.5" />
            {bedTypeLabels[roomType.bedType] || roomType.bedType}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            可住 {roomType.maxOccupancy} 人
          </span>
          <div className="flex items-center gap-1 text-primary-500 dark:text-primary-500">
            {amenityIcons(roomType.amenities)}
          </div>
        </div>

        {reason && reason !== '综合推荐' && (
          <div className="px-3 py-2 bg-gold-50 dark:bg-gold-900/20 rounded-lg border border-gold-100 dark:border-gold-800">
            <p className="text-xs text-gold-700 dark:text-gold-400 flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>{reason}</span>
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {roomType.amenities.slice(0, 4).map((amenity) => (
            <span
              key={amenity}
              className="px-2 py-0.5 text-xs bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-400 rounded-md"
            >
              {amenity}
            </span>
          ))}
          {roomType.amenities.length > 4 && (
            <span className="px-2 py-0.5 text-xs text-primary-400 dark:text-primary-500">
              +{roomType.amenities.length - 4}
            </span>
          )}
        </div>
      </CardContent>

      <div className="px-4 pb-4 pt-0">
        <div className="flex items-end justify-between">
          <div>
            {originalTotal > totalPrice && (
              <p className="text-xs text-primary-400 dark:text-primary-500 line-through">
                ¥{originalTotal}
              </p>
            )}
            <div className="flex items-baseline gap-1">
              <span className="text-xs text-primary-500 dark:text-primary-400">
                ¥
              </span>
              <span className="text-2xl font-bold text-gold-600 dark:text-gold-400">
                {roomType.basePrice}
              </span>
              <span className="text-xs text-primary-500 dark:text-primary-400">
                /晚
              </span>
            </div>
            <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5">
              {nights > 0 ? `${nights}晚共 ¥${totalPrice}` : `共 ¥${totalPrice}起`}
              {originalTotal > totalPrice && (
                <span className="ml-1.5 text-emerald-600 dark:text-emerald-400">
                  省 ¥{originalTotal - totalPrice}
                </span>
              )}
            </p>
          </div>
          <Button
            variant="secondary"
            size="md"
            onClick={onBook}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            立即预订
          </Button>
        </div>
      </div>
    </Card>
  );
}

function CountdownTimerWrapper({ bookingId }: { bookingId: string }) {
  const remaining = useLockCountdown(bookingId);
  const minutes = Math.ceil(remaining / 60000);

  if (remaining <= 0) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-800 text-center">
        <Clock className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="font-semibold text-red-700 dark:text-red-400">倒计时已结束</p>
      </div>
    );
  }

  return (
    <CountdownTimer
      initialMinutes={Math.max(1, Math.ceil(minutes / 30) === 0 ? 30 : minutes)}
      size="md"
      variant={remaining <= 300000 ? 'urgent' : remaining <= 600000 ? 'warning' : 'default'}
      showControls={false}
      autoStart
    />
  );
}

function BookingListItem({ booking }: { booking: Booking }) {
  const remaining = useLockCountdown(booking.id);
  const statusConfig = getStatusBadgeConfig(booking.status);
  const roomType = useRoomStore.getState().roomTypes.find((rt) => rt.id === booking.roomTypeId);

  const isLocked = booking.status === 'locked' && remaining > 0;
  const isExpired = booking.status === 'locked' && remaining <= 0;

  return (
    <div className="p-4 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h4 className="font-semibold text-primary-900 dark:text-white truncate">
              {roomType?.name || booking.name}
            </h4>
            {isLocked ? (
              <MiniTimer seconds={Math.ceil(remaining / 1000)} />
            ) : isExpired ? (
              <Badge variant="danger" size="sm">
                已超时
              </Badge>
            ) : (
              <Badge variant={statusConfig.variant as any} size="sm" pulse={statusConfig.pulse}>
                {statusConfig.label}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-xs text-primary-500 dark:text-primary-400">入住</p>
              <p className="font-medium text-primary-800 dark:text-primary-300">
                {booking.checkInDate}
              </p>
            </div>
            <div>
              <p className="text-xs text-primary-500 dark:text-primary-400">离店</p>
              <p className="font-medium text-primary-800 dark:text-primary-300">
                {booking.checkOutDate}
              </p>
            </div>
            <div>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                入住人
              </p>
              <p className="font-medium text-primary-800 dark:text-primary-300 flex items-center gap-1">
                <UserCheck className="w-3 h-3" />
                {booking.guestName}
              </p>
            </div>
            <div>
              <p className="text-xs text-primary-500 dark:text-primary-400">金额</p>
              <p className="font-bold text-gold-600 dark:text-gold-400">
                ¥{booking.totalPrice}
              </p>
            </div>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <p className="text-xs text-primary-400 dark:text-primary-500">
            {booking.bookingNumber}
          </p>
          <p className="text-xs text-primary-500 dark:text-primary-400 mt-1">
            {booking.nights} 晚 · {booking.adults + booking.children} 人
          </p>
        </div>
      </div>
    </div>
  );
}
