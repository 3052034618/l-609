import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Building2,
  Bed,
  Users,
  Calendar,
  Wrench,
  Sparkles,
  CheckCircle,
  XCircle,
  RefreshCw,
  Clock,
  User,
  Phone,
  Info,
  ArrowUpRight,
} from 'lucide-react';
import { useRoomStore, getRoomStatusBadge } from '@/store/useRoomStore';
import { useBookingStore } from '@/store/useBookingStore';
import type { Room, RoomStatus, RoomType, Booking } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Loading } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

const statusCardStyles: Record<RoomStatus, string> = {
  available: 'bg-emerald-50 border-emerald-300 hover:border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-800',
  occupied: 'bg-sky-50 border-sky-300 hover:border-sky-400 dark:bg-sky-950/40 dark:border-sky-800',
  cleaning: 'bg-amber-50 border-amber-300 hover:border-amber-400 dark:bg-amber-950/40 dark:border-amber-800',
  maintenance: 'bg-red-50 border-red-300 hover:border-red-400 dark:bg-red-950/40 dark:border-red-800',
  reserved: 'bg-purple-50 border-purple-300 hover:border-purple-400 dark:bg-purple-950/40 dark:border-purple-800',
};

const statusTextColors: Record<RoomStatus, string> = {
  available: 'text-emerald-700 dark:text-emerald-400',
  occupied: 'text-sky-700 dark:text-sky-400',
  cleaning: 'text-amber-700 dark:text-amber-400',
  maintenance: 'text-red-700 dark:text-red-400',
  reserved: 'text-purple-700 dark:text-purple-400',
};

const roomTypeAbbrev: Record<string, string> = {
  '标准大床房': 'SK',
  '标准双床房': 'ST',
  '豪华大床房': 'DK',
  '行政套房': 'ES',
  '家庭套房': 'FS',
  '总统套房': 'PS',
};

function getRoomTypeAbbrev(name: string): string {
  return roomTypeAbbrev[name] || name.slice(0, 2);
}

interface RoomWithDetails extends Room {
  roomType?: RoomType;
  currentBooking?: Booking;
}

export default function Rooms() {
  const {
    rooms,
    roomTypes,
    isLoading,
    fetchRooms,
    fetchRoomTypes,
    updateRoomStatus,
    getFilteredRooms,
    setFilters,
    resetFilters,
  } = useRoomStore();

  const { bookings, fetchBookings } = useBookingStore();

  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<RoomWithDetails | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchRooms();
    fetchRoomTypes();
    fetchBookings();
  }, [fetchRooms, fetchRoomTypes, fetchBookings]);

  useEffect(() => {
    const filters: {
      status?: RoomStatus;
      roomTypeId?: string;
      floor?: number;
    } = {};
    if (selectedStatus !== 'all') {
      filters.status = selectedStatus as RoomStatus;
    }
    if (selectedRoomTypeId) {
      filters.roomTypeId = selectedRoomTypeId;
    }
    if (selectedFloor !== 'all') {
      filters.floor = parseInt(selectedFloor);
    }
    setFilters(filters);
  }, [selectedStatus, selectedRoomTypeId, selectedFloor, setFilters]);

  const floors = useMemo(() => {
    const floorSet = new Set<number>();
    rooms.forEach((r) => floorSet.add(r.floor));
    return Array.from(floorSet).sort((a, b) => a - b);
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    let result = getFilteredRooms();
    if (searchText.trim()) {
      const search = searchText.trim().toLowerCase();
      result = result.filter((r) => r.roomNumber.toLowerCase().includes(search));
    }
    return result as RoomWithDetails[];
  }, [getFilteredRooms, searchText, rooms]);

  const roomsWithDetails = useMemo(() => {
    const roomTypeMap = new Map(roomTypes.map((rt) => [rt.id, rt]));
    const bookingMap = new Map(
      bookings
        .filter(
          (b) =>
            b.status === 'checked-in' ||
            b.status === 'confirmed',
        )
        .map((b) => [b.roomId, b]),
    );
    return filteredRooms.map((r) => ({
      ...r,
      roomType: roomTypeMap.get(r.roomTypeId),
      currentBooking: bookingMap.get(r.id),
    }));
  }, [filteredRooms, roomTypes, bookings]);

  const roomsGroupedByFloor = useMemo(() => {
    const groups: Record<number, RoomWithDetails[]> = {};
    roomsWithDetails.forEach((r) => {
      if (!groups[r.floor]) groups[r.floor] = [];
      groups[r.floor].push(r);
    });
    Object.keys(groups).forEach((key) => {
      const floor = parseInt(key);
      groups[floor].sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));
    });
    return groups;
  }, [roomsWithDetails]);

  const stats = useMemo(() => {
    const total = rooms.length;
    const available = rooms.filter((r) => r.status === 'available').length;
    const occupied = rooms.filter((r) => r.status === 'occupied').length;
    const cleaning = rooms.filter((r) => r.status === 'cleaning').length;
    const maintenance = rooms.filter((r) => r.status === 'maintenance').length;
    return { total, available, occupied, cleaning, maintenance };
  }, [rooms]);

  const floorOptions = useMemo(() => {
    return [
      { value: 'all', label: '全部楼层' },
      ...floors.map((f) => ({ value: String(f), label: `${f}F` })),
    ];
  }, [floors]);

  const statusOptions = [
    { value: 'all', label: '全部状态' },
    { value: 'available', label: '空闲' },
    { value: 'occupied', label: '已入住' },
    { value: 'cleaning', label: '清洁中' },
    { value: 'maintenance', label: '维修中' },
    { value: 'reserved', label: '已预订' },
  ];

  const roomTypeOptions = useMemo(() => {
    return [
      { value: '', label: '全部房型' },
      ...roomTypes.map((rt) => ({ value: rt.id, label: rt.name })),
    ];
  }, [roomTypes]);

  const handleRoomClick = (room: RoomWithDetails) => {
    setSelectedRoom(room);
    setIsDetailModalOpen(true);
  };

  const handleUpdateStatus = async (roomId: string, status: RoomStatus) => {
    setActionLoading(status);
    try {
      await updateRoomStatus(roomId, status);
      await fetchRooms();
    } finally {
      setActionLoading(null);
    }
  };

  const handleReset = () => {
    setSelectedFloor('all');
    setSelectedStatus('all');
    setSelectedRoomTypeId('');
    setSearchText('');
    resetFilters();
  };

  const renderRoomCard = (room: RoomWithDetails) => {
    const badge = getRoomStatusBadge(room.status);
    const abbreviation = room.roomType
      ? getRoomTypeAbbrev(room.roomType.name)
      : '--';
    const guestName = room.currentBooking?.guestName;

    return (
      <button
        key={room.id}
        onClick={() => handleRoomClick(room)}
        className={cn(
          'relative flex flex-col items-center justify-center w-full aspect-square rounded-xl border-2 p-2 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 active:scale-95',
          statusCardStyles[room.status],
        )}
      >
        <div
          className={cn(
            'text-lg font-bold mb-0.5',
            statusTextColors[room.status],
          )}
        >
          {room.roomNumber}
        </div>
        <div
          className={cn(
            'text-xs font-medium px-1.5 py-0.5 rounded bg-white/60 dark:bg-black/20 mb-1',
            statusTextColors[room.status],
          )}
        >
          {abbreviation}
        </div>
        <div
          className={cn(
            'text-xs truncate max-w-full px-1',
            guestName ? 'text-primary-700 dark:text-primary-300' : 'text-primary-400',
          )}
          title={guestName}
        >
          {guestName || <span className="opacity-50">—</span>}
        </div>
        <div className="absolute top-1 right-1">
          <span className={cn('inline-block w-2 h-2 rounded-full', badge.color.split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500'))} />
        </div>
      </button>
    );
  };

  if (isLoading && rooms.length === 0) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <Loading size="lg" text="加载房间数据..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-900 dark:text-white font-display flex items-center gap-2">
            <Building2 className="w-7 h-7 text-gold-500" />
            房态管理
          </h1>
          <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">
            实时查看和管理所有房间状态
          </p>
        </div>
        <Button
          variant="outline"
          leftIcon={<RefreshCw className="w-4 h-4" />}
          onClick={() => {
            fetchRooms();
            fetchBookings();
          }}
        >
          刷新
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card variant="gradient">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-primary-500 dark:text-primary-400">总房间</p>
                <p className="text-2xl font-bold text-primary-900 dark:text-white mt-1">
                  {stats.total}
                </p>
              </div>
              <Building2 className="w-8 h-8 text-primary-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="default" className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400">空闲</p>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                  {stats.available}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="default" className="border-sky-200 dark:border-sky-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-sky-600 dark:text-sky-400">已入住</p>
                <p className="text-2xl font-bold text-sky-700 dark:text-sky-400 mt-1">
                  {stats.occupied}
                </p>
              </div>
              <Users className="w-8 h-8 text-sky-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="default" className="border-amber-200 dark:border-amber-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-amber-600 dark:text-amber-400">清洁中</p>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1">
                  {stats.cleaning}
                </p>
              </div>
              <Sparkles className="w-8 h-8 text-amber-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="default" className="border-red-200 dark:border-red-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-red-600 dark:text-red-400">维修中</p>
                <p className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">
                  {stats.maintenance}
                </p>
              </div>
              <Wrench className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card variant="default">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Filter className="w-5 h-5 text-primary-400 flex-shrink-0" />
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <Select
                size="sm"
                options={floorOptions}
                value={selectedFloor}
                onChange={(e) => setSelectedFloor(e.target.value)}
                wrapperClassName="w-32"
              />
              <Select
                size="sm"
                options={statusOptions}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                wrapperClassName="w-32"
              />
              <Select
                size="sm"
                options={roomTypeOptions}
                value={selectedRoomTypeId}
                onChange={(e) => setSelectedRoomTypeId(e.target.value)}
                wrapperClassName="w-40"
              />
              <Input
                size="sm"
                placeholder="搜索房号..."
                showSearchIcon
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                wrapperClassName="w-44"
              />
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
            >
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {Object.keys(roomsGroupedByFloor).length === 0 ? (
        <EmptyState
          icon={<XCircle className="w-12 h-12" />}
          title="暂无匹配的房间"
          description="尝试调整筛选条件或搜索关键词"
          action={{
            label: '重置筛选',
            onClick: handleReset,
          }}
        />
      ) : (
        <div className="space-y-6">
          {Object.entries(roomsGroupedByFloor)
            .sort(([a], [b]) => parseInt(a) - parseInt(b))
            .map(([floor, floorRooms]) => (
              <div key={floor} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-6 bg-gradient-to-b from-gold-400 to-gold-600 rounded-full" />
                    <h2 className="text-lg font-bold text-primary-900 dark:text-white">
                      {floor}F 楼层
                    </h2>
                  </div>
                  <Badge variant="default" size="sm">
                    共 {floorRooms.length} 间
                  </Badge>
                  <div className="flex-1 h-px bg-primary-100 dark:bg-primary-800" />
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-3">
                  {floorRooms.map(renderRoomCard)}
                </div>
              </div>
            ))}
        </div>
      )}

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={
          selectedRoom
            ? `房间 ${selectedRoom.roomNumber} 详情`
            : '房间详情'
        }
        description={selectedRoom?.roomType?.name}
        size="lg"
      >
        {selectedRoom && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-3 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    房间信息
                  </h3>
                  <div className="grid grid-cols-2 gap-3 p-4 bg-primary-50 dark:bg-primary-900/50 rounded-xl">
                    <div>
                      <p className="text-xs text-primary-500 dark:text-primary-400">状态</p>
                      <div className="mt-1">
                        <StatusBadge status={selectedRoom.status} />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-primary-500 dark:text-primary-400">楼层</p>
                      <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                        {selectedRoom.floor}F
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-primary-500 dark:text-primary-400">面积</p>
                      <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                        {selectedRoom.area}㎡
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-primary-500 dark:text-primary-400">朝向</p>
                      <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                        {selectedRoom.orientation}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-primary-500 dark:text-primary-400">景观</p>
                      <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                        {selectedRoom.view}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedRoom.currentBooking && (
                  <div>
                    <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      当前入住信息
                    </h3>
                    <div className="space-y-3 p-4 bg-sky-50 dark:bg-sky-950/30 rounded-xl border border-sky-200 dark:border-sky-800">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-sky-200 dark:bg-sky-800 flex items-center justify-center">
                          <User className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        </div>
                        <div>
                          <p className="font-medium text-primary-900 dark:text-white">
                            {selectedRoom.currentBooking.guestName}
                          </p>
                          <p className="text-xs text-primary-500 dark:text-primary-400 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {selectedRoom.currentBooking.guestPhone}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-sky-200 dark:border-sky-800">
                        <div>
                          <p className="text-xs text-primary-500 dark:text-primary-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            入住日期
                          </p>
                          <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                            {dayjs(selectedRoom.currentBooking.checkInDate).format('YYYY-MM-DD')}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-primary-500 dark:text-primary-400 flex items-center gap-1">
                            <ArrowUpRight className="w-3 h-3" />
                            离店日期
                          </p>
                          <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                            {dayjs(selectedRoom.currentBooking.checkOutDate).format('YYYY-MM-DD')}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-primary-500 dark:text-primary-400">
                            入住晚数
                          </p>
                          <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                            {selectedRoom.currentBooking.nights} 晚
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-primary-500 dark:text-primary-400">
                            预订号
                          </p>
                          <p className="text-sm font-medium text-primary-900 dark:text-white mt-1">
                            {selectedRoom.currentBooking.bookingNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    清洁与维护
                  </h3>
                  <div className="space-y-3 p-4 bg-primary-50 dark:bg-primary-900/50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-primary-500 dark:text-primary-400">
                        上次清洁
                      </span>
                      <span className="text-sm font-medium text-primary-900 dark:text-white">
                        {selectedRoom.lastCleanedAt
                          ? dayjs(selectedRoom.lastCleanedAt).format('MM-DD HH:mm')
                          : '无记录'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-primary-500 dark:text-primary-400">
                        上次维护
                      </span>
                      <span className="text-sm font-medium text-primary-900 dark:text-white">
                        {selectedRoom.lastMaintainedAt
                          ? dayjs(selectedRoom.lastMaintainedAt).format('YYYY-MM-DD')
                          : '无记录'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-primary-500 dark:text-primary-400">
                        下次维护
                      </span>
                      <span className="text-sm font-medium text-primary-900 dark:text-white">
                        {selectedRoom.nextMaintenanceAt
                          ? dayjs(selectedRoom.nextMaintenanceAt).format('YYYY-MM-DD')
                          : '无计划'}
                      </span>
                    </div>
                    {selectedRoom.notes && (
                      <div className="pt-3 border-t border-primary-200 dark:border-primary-700">
                        <p className="text-xs text-primary-500 dark:text-primary-400 mb-1">
                          备注
                        </p>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {selectedRoom.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-3 flex items-center gap-2">
                    <Bed className="w-4 h-4" />
                    操作
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="success"
                      size="sm"
                      isLoading={actionLoading === 'available'}
                      disabled={selectedRoom.status === 'available'}
                      onClick={() => handleUpdateStatus(selectedRoom.id, 'available')}
                    >
                      释放房间
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={actionLoading === 'occupied'}
                      disabled={selectedRoom.status === 'occupied' || selectedRoom.status === 'maintenance'}
                      onClick={() => handleUpdateStatus(selectedRoom.id, 'occupied')}
                    >
                      办理入住
                    </Button>
                    <Button
                      variant="warning"
                      size="sm"
                      isLoading={actionLoading === 'cleaning'}
                      disabled={selectedRoom.status === 'cleaning' || selectedRoom.status === 'occupied' || selectedRoom.status === 'maintenance'}
                      onClick={() => handleUpdateStatus(selectedRoom.id, 'cleaning')}
                    >
                      开始清洁
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      isLoading={actionLoading === 'available_clean'}
                      disabled={selectedRoom.status !== 'cleaning'}
                      onClick={() => handleUpdateStatus(selectedRoom.id, 'available')}
                    >
                      清洁完成
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={actionLoading === 'maintenance'}
                      disabled={selectedRoom.status === 'maintenance' || selectedRoom.status === 'occupied'}
                      onClick={() => handleUpdateStatus(selectedRoom.id, 'maintenance')}
                      className="col-span-2"
                    >
                      <Wrench className="w-4 h-4" />
                      报修
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
