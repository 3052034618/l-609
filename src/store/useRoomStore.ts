import { create } from 'zustand';
import type { Room, RoomType, RoomStatus, RoomTypeRecommendation } from '../types';
import { mockService } from '../mock/mock.service';
import { notificationService } from '../services/notification.service';
import { recommendationService } from '../services/recommendation.service';

interface RoomState {
  rooms: Room[];
  roomTypes: RoomType[];
  recommendations: RoomTypeRecommendation[];
  selectedRoom: Room | null;
  selectedRoomType: RoomType | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: RoomStatus;
    roomTypeId?: string;
    floor?: number;
    minPrice?: number;
    maxPrice?: number;
  };

  fetchRooms: () => Promise<void>;
  fetchRoomTypes: () => Promise<void>;
  fetchRoomsByType: (roomTypeId: string) => Promise<void>;
  
  getRecommendations: (checkIn: Date, checkOut: Date, preferences: { guests: number; budget?: number }) => Promise<void>;
  getDynamicPricing: (roomTypeId: string, checkIn: Date, checkOut: Date) => Promise<any>;
  
  updateRoomStatus: (roomId: string, status: RoomStatus) => Promise<Room>;
  selectRoom: (room: Room | null) => void;
  selectRoomType: (roomType: RoomType | null) => void;
  
  setFilters: (filters: Partial<RoomState['filters']>) => void;
  resetFilters: () => void;
  
  getFilteredRooms: () => Room[];
  getAvailableRoomsCount: () => number;
  getOccupancyRate: () => number;
  
  clearError: () => void;
}

const defaultFilters: RoomState['filters'] = {};

export const useRoomStore = create<RoomState>((set, get) => ({
  rooms: [],
  roomTypes: [],
  recommendations: [],
  selectedRoom: null,
  selectedRoomType: null,
  isLoading: false,
  error: null,
  filters: defaultFilters,

  fetchRooms: async () => {
    set({ isLoading: true, error: null });
    try {
      const rooms = mockService.getRoomsList();
      set({ rooms, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取房间列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchRoomTypes: async () => {
    set({ isLoading: true, error: null });
    try {
      const roomTypes = await mockService.getRoomTypes();
      set({ roomTypes, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取房型列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchRoomsByType: async (roomTypeId: string) => {
    set({ isLoading: true, error: null });
    try {
      const rooms = await mockService.getRoomsByType(roomTypeId);
      set({ rooms, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取房间列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  getRecommendations: async (checkIn, checkOut, preferences) => {
    set({ isLoading: true, error: null });
    try {
      const recommendations = await recommendationService.recommendRoomTypes(
        checkIn,
        checkOut,
        preferences,
      );
      set({ recommendations, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取推荐失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  getDynamicPricing: async (roomTypeId, checkIn, checkOut) => {
    set({ isLoading: true, error: null });
    try {
      const pricing = await recommendationService.getDynamicPricing(
        roomTypeId,
        checkIn,
        checkOut,
      );
      set({ isLoading: false });
      return pricing;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取动态定价失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateRoomStatus: async (roomId: string, status: RoomStatus) => {
    set({ isLoading: true, error: null });
    try {
      const room = await mockService.updateRoomStatus(roomId, status);
      set(state => ({
        rooms: state.rooms.map(r => r.id === roomId ? room : r),
        isLoading: false,
      }));

      const statusMessages: Record<RoomStatus, { title: string; message: string }> = {
        available: { title: '房间已释放', message: `房间 ${room.roomNumber} 已标记为可用` },
        occupied: { title: '房间已入住', message: `房间 ${room.roomNumber} 已标记为入住` },
        cleaning: { title: '清洁任务已分配', message: `房间 ${room.roomNumber} 正在清洁中` },
        maintenance: { title: '维修任务已创建', message: `房间 ${room.roomNumber} 正在维修中` },
        reserved: { title: '房间已预订', message: `房间 ${room.roomNumber} 已标记为已预订` },
      };

      const now = new Date().toISOString();
      notificationService.notify({
        type: status === 'maintenance' ? 'warning' : 'info',
        title: statusMessages[status].title,
        message: statusMessages[status].message,
        updatedAt: now,
      });

      return room;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '更新房间状态失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  selectRoom: (room: Room | null) => {
    set({ selectedRoom: room });
  },

  selectRoomType: (roomType: RoomType | null) => {
    set({ selectedRoomType: roomType });
  },

  setFilters: (filters: Partial<RoomState['filters']>) => {
    set(state => ({
      filters: { ...state.filters, ...filters },
    }));
  },

  resetFilters: () => {
    set({ filters: defaultFilters });
  },

  getFilteredRooms: () => {
    const { rooms, filters, roomTypes } = get();
    let filtered = [...rooms];

    if (filters.status) {
      filtered = filtered.filter(r => r.status === filters.status);
    }

    if (filters.roomTypeId) {
      filtered = filtered.filter(r => r.roomTypeId === filters.roomTypeId);
    }

    if (filters.floor) {
      filtered = filtered.filter(r => r.floor === filters.floor);
    }

    if (filters.minPrice || filters.maxPrice) {
      const roomTypeMap = new Map(roomTypes.map(rt => [rt.id, rt]));
      filtered = filtered.filter(r => {
        const roomType = roomTypeMap.get(r.roomTypeId);
        if (!roomType) return true;
        if (filters.minPrice && roomType.basePrice < filters.minPrice) return false;
        if (filters.maxPrice && roomType.basePrice > filters.maxPrice) return false;
        return true;
      });
    }

    return filtered.sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));
  },

  getAvailableRoomsCount: () => {
    const { rooms } = get();
    return rooms.filter(r => r.status === 'available').length;
  },

  getOccupancyRate: () => {
    const { rooms } = get();
    if (rooms.length === 0) return 0;
    const occupied = rooms.filter(r => r.status === 'occupied').length;
    return Math.round((occupied / rooms.length) * 100 * 10) / 10;
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const useRooms = () => useRoomStore(state => state.rooms);
export const useRoomTypes = () => useRoomStore(state => state.roomTypes);
export const useRoomRecommendations = () => useRoomStore(state => state.recommendations);
export const useSelectedRoom = () => useRoomStore(state => state.selectedRoom);
export const useSelectedRoomType = () => useRoomStore(state => state.selectedRoomType);
export const useRoomFilters = () => useRoomStore(state => state.filters);
export const useRoomLoading = () => useRoomStore(state => state.isLoading);
export const useRoomError = () => useRoomStore(state => state.error);

export const useFilteredRooms = () => {
  return useRoomStore(state => state.getFilteredRooms());
};

export const useAvailableRoomsCount = () => {
  return useRoomStore(state => state.getAvailableRoomsCount());
};

export const useOccupancyRate = () => {
  return useRoomStore(state => state.getOccupancyRate());
};

export const getRoomStatusBadge = (status: RoomStatus): { label: string; color: string } => {
  const statusConfig: Record<RoomStatus, { label: string; color: string }> = {
    available: { label: '可用', color: 'bg-green-100 text-green-800' },
    occupied: { label: '已入住', color: 'bg-blue-100 text-blue-800' },
    cleaning: { label: '清洁中', color: 'bg-yellow-100 text-yellow-800' },
    maintenance: { label: '维修中', color: 'bg-red-100 text-red-800' },
    reserved: { label: '已预订', color: 'bg-purple-100 text-purple-800' },
  };
  return statusConfig[status];
};

export const getRoomTypeById = (roomTypeId: string): RoomType | undefined => {
  const { roomTypes } = useRoomStore.getState();
  return roomTypes.find(rt => rt.id === roomTypeId);
};

export const getRoomById = (roomId: string): Room | undefined => {
  const { rooms } = useRoomStore.getState();
  return rooms.find(r => r.id === roomId);
};
