import { create } from 'zustand';
import dayjs from 'dayjs';
import type {
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
} from '../types';
import { mockService } from '../mock/mock.service';
import { timerService } from '../services/timer.service';
import { notificationService } from '../services/notification.service';
import { recommendationService } from '../services/recommendation.service';
import { KITCHEN_ORDER_TIMEOUT } from '../services/booking.service';

interface DiningState {
  menuItems: MenuItem[];
  orders: Order[];
  kitchenQueue: Order[];
  selectedOrder: Order | null;
  selectedMenuItems: OrderItem[];
  isLoading: boolean;
  error: string | null;
  filters: {
    category?: string;
    status?: OrderStatus;
    type?: OrderType;
    dateRange?: { start: Date; end: Date };
  };
  orderCountdowns: Record<string, number>;
  countdownInterval: NodeJS.Timeout | null;

  fetchMenuItems: (category?: string) => Promise<void>;
  fetchOrders: (status?: OrderStatus, type?: OrderType) => Promise<void>;
  fetchKitchenQueue: () => Promise<void>;
  fetchRecommendedMenuItems: (category?: string, limit?: number, preferences?: any) => Promise<void>;
  
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<Order>;
  cancelOrder: (orderId: string) => Promise<Order>;
  
  addMenuItemToOrder: (menuItem: MenuItem, quantity: number, notes?: string) => void;
  removeMenuItemFromOrder: (menuItemId: string) => void;
  updateMenuItemQuantity: (menuItemId: string, quantity: number) => void;
  clearSelectedItems: () => void;
  calculateTotal: () => number;
  
  selectOrder: (order: Order | null) => void;
  
  setFilters: (filters: Partial<DiningState['filters']>) => Promise<void>;
  resetFilters: () => void;
  
  getFilteredOrders: () => Order[];
  getFilteredMenuItems: () => MenuItem[];
  getKitchenQueueCount: () => number;
  getPendingOrdersCount: () => number;
  getAveragePreparationTime: () => number;
  
  startOrderCountdown: (orderId: string) => void;
  stopOrderCountdown: (orderId: string) => void;
  startAllCountdowns: () => void;
  stopAllCountdowns: () => void;
  
  checkLowStock: () => MenuItem[];
  clearError: () => void;
}

const defaultFilters: DiningState['filters'] = {};

export const useDiningStore = create<DiningState>((set, get) => ({
  menuItems: [],
  orders: [],
  kitchenQueue: [],
  selectedOrder: null,
  selectedMenuItems: [],
  isLoading: false,
  error: null,
  filters: defaultFilters,
  orderCountdowns: {},
  countdownInterval: null,

  fetchMenuItems: async (category?: string) => {
    set({ isLoading: true, error: null });
    try {
      const items = await mockService.getMenuItems(category);
      set({ menuItems: items, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取菜单失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchOrders: async (status?: OrderStatus, type?: OrderType) => {
    set({ isLoading: true, error: null });
    try {
      const orders = await mockService.getOrders(status, type);
      set({ orders, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取订单列表失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchKitchenQueue: async () => {
    set({ isLoading: true, error: null });
    try {
      const orders = await mockService.getOrders();
      const kitchenQueue = orders.filter(
        o => o.status === 'pending' || o.status === 'preparing' || o.status === 'escalated'
      ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      set({ kitchenQueue, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取厨房队列失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchRecommendedMenuItems: async (category?: string, limit: number = 5, preferences?: any) => {
    set({ isLoading: true, error: null });
    try {
      const items = await recommendationService.recommendMenuItems(category, limit, preferences);
      set({ menuItems: items, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取推荐菜单失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  createOrder: async (orderData) => {
    set({ isLoading: true, error: null });
    try {
      const { selectedMenuItems } = get();
      
      if (selectedMenuItems.length === 0) {
        throw new Error('请选择至少一个菜品');
      }

      const subtotal = selectedMenuItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const serviceChargeRate = 0.1;
      const calculatedServiceCharge = Math.round(subtotal * serviceChargeRate);
      const calculatedTotalAmount = subtotal + calculatedServiceCharge + (orderData.tax || 0) - (orderData.discount || 0);

      const order = await mockService.createOrder({
        ...orderData,
        items: selectedMenuItems,
        subtotal,
        serviceCharge: orderData.serviceCharge !== undefined ? orderData.serviceCharge : calculatedServiceCharge,
        totalAmount: orderData.totalAmount !== undefined ? orderData.totalAmount : calculatedTotalAmount,
        status: 'pending',
      });

      timerService.startKitchenOrderTimer(order.id, KITCHEN_ORDER_TIMEOUT);
      get().startOrderCountdown(order.id);
      
      set(state => ({
        orders: [...state.orders, order],
        kitchenQueue: [...state.kitchenQueue, order].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        ),
        selectedMenuItems: [],
        isLoading: false,
      }));

      notificationService.notify({
        type: 'success',
        title: '订单已创建',
        message: `订单 ${order.id} 已成功提交，正在准备中`,
        actionUrl: `/dining/orders/${order.id}`,
      });

      const lowStockItems = get().checkLowStock();
      lowStockItems.forEach(item => {
        notificationService.notifyLowStock(item.id, item.name);
      });

      return order;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '创建订单失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateOrderStatus: async (orderId: string, status: OrderStatus) => {
    set({ isLoading: true, error: null });
    try {
      const order = await mockService.updateOrderStatus(orderId, status);
      
      if (status === 'preparing') {
        timerService.startKitchenOrderTimer(orderId);
        get().startOrderCountdown(orderId);
      } else if (status === 'ready' || status === 'served' || status === 'cancelled') {
        timerService.clearKitchenOrderTimer(orderId);
        get().stopOrderCountdown(orderId);
      }

      set(state => ({
        orders: state.orders.map(o => o.id === orderId ? order : o),
        kitchenQueue: state.kitchenQueue
          .map(o => o.id === orderId ? order : o)
          .filter(o => o.status === 'pending' || o.status === 'preparing' || o.status === 'escalated')
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
        isLoading: false,
      }));

      if (status === 'escalated') {
        notificationService.notifyKitchenOrderTimeout(orderId);
      } else {
        notificationService.notifyOrderStatusChanged(orderId, status);
      }

      return order;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '更新订单状态失败';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  cancelOrder: async (orderId: string) => {
    return get().updateOrderStatus(orderId, 'cancelled');
  },

  addMenuItemToOrder: (menuItem: MenuItem, quantity: number, notes?: string) => {
    set(state => {
      const existingIndex = state.selectedMenuItems.findIndex(
        item => item.menuItemId === menuItem.id
      );

      let newSelectedItems: OrderItem[];
      if (existingIndex >= 0) {
        newSelectedItems = [...state.selectedMenuItems];
        newSelectedItems[existingIndex].quantity += quantity;
        newSelectedItems[existingIndex].subtotal = newSelectedItems[existingIndex].quantity * newSelectedItems[existingIndex].unitPrice;
        if (notes) {
          newSelectedItems[existingIndex].notes = notes;
        }
      } else {
        newSelectedItems = [
          ...state.selectedMenuItems,
          {
            id: `order-item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            menuItemId: menuItem.id,
            menuItemName: menuItem.name,
            quantity,
            unitPrice: menuItem.price,
            subtotal: quantity * menuItem.price,
            notes,
          },
        ];
      }

      return { selectedMenuItems: newSelectedItems };
    });
  },

  removeMenuItemFromOrder: (menuItemId: string) => {
    set(state => ({
      selectedMenuItems: state.selectedMenuItems.filter(
        item => item.menuItemId !== menuItemId
      ),
    }));
  },

  updateMenuItemQuantity: (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeMenuItemFromOrder(menuItemId);
      return;
    }
    set(state => ({
      selectedMenuItems: state.selectedMenuItems.map(item =>
        item.menuItemId === menuItemId
          ? { ...item, quantity, subtotal: quantity * item.unitPrice }
          : item
      ),
    }));
  },

  clearSelectedItems: () => {
    set({ selectedMenuItems: [] });
  },

  calculateTotal: () => {
    const { selectedMenuItems } = get();
    return selectedMenuItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
  },

  selectOrder: (order: Order | null) => {
    set({ selectedOrder: order });
  },

  setFilters: async (filters: Partial<DiningState['filters']>) => {
    set(state => ({
      filters: { ...state.filters, ...filters },
    }));
    
    if (filters.status || filters.type) {
      await get().fetchOrders(filters.status, filters.type);
    }
    if (filters.category) {
      await get().fetchMenuItems(filters.category);
    }
  },

  resetFilters: () => {
    set({ filters: defaultFilters });
    get().fetchOrders();
    get().fetchMenuItems();
  },

  getFilteredOrders: () => {
    const { orders, filters } = get();
    let filtered = [...orders];

    if (filters.status) {
      filtered = filtered.filter(o => o.status === filters.status);
    }
    if (filters.type) {
      filtered = filtered.filter(o => o.type === filters.type);
    }
    if (filters.dateRange) {
      const { start, end } = filters.dateRange;
      filtered = filtered.filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= start && orderDate <= end;
      });
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getFilteredMenuItems: () => {
    const { menuItems, filters } = get();
    let filtered = [...menuItems];

    if (filters.category) {
      filtered = filtered.filter(m => m.category === filters.category);
    }

    return filtered.sort((a, b) => b.soldCount - a.soldCount);
  },

  getKitchenQueueCount: () => {
    return get().kitchenQueue.filter(
      o => o.status === 'pending' || o.status === 'preparing'
    ).length;
  },

  getPendingOrdersCount: () => {
    return get().orders.filter(o => o.status === 'pending').length;
  },

  getAveragePreparationTime: () => {
    const { orders } = get();
    const completedOrders = orders.filter(
      o => o.status === 'served' && o.createdAt && o.servedAt
    );

    if (completedOrders.length === 0) return 0;

    const totalTime = completedOrders.reduce((sum, o) => {
      const prepTime = new Date(o.servedAt!).getTime() - new Date(o.createdAt).getTime();
      return sum + prepTime;
    }, 0);

    return Math.round(totalTime / completedOrders.length / 60000);
  },

  startOrderCountdown: (orderId: string) => {
    set(state => ({
      orderCountdowns: {
        ...state.orderCountdowns,
        [orderId]: KITCHEN_ORDER_TIMEOUT,
      },
    }));

    if (!get().countdownInterval) {
      const interval = setInterval(() => {
        set(state => {
          const newCountdowns: Record<string, number> = {};
          for (const [id, remaining] of Object.entries(state.orderCountdowns)) {
            const newRemaining = remaining - 1000;
            if (newRemaining > 0) {
              newCountdowns[id] = newRemaining;
            } else {
              delete newCountdowns[id];
            }
          }
          return { orderCountdowns: newCountdowns };
        });
      }, 1000);
      set({ countdownInterval: interval });
    }
  },

  stopOrderCountdown: (orderId: string) => {
    set(state => {
      const newCountdowns = { ...state.orderCountdowns };
      delete newCountdowns[orderId];
      return { orderCountdowns: newCountdowns };
    });

    if (Object.keys(get().orderCountdowns).length === 0 && get().countdownInterval) {
      clearInterval(get().countdownInterval!);
      set({ countdownInterval: null });
    }
  },

  startAllCountdowns: () => {
    const { kitchenQueue } = get();
    const now = new Date();
    
    kitchenQueue.forEach(order => {
      if (order.status === 'pending' || order.status === 'preparing') {
        const createdAt = new Date(order.createdAt);
        const elapsed = now.getTime() - createdAt.getTime();
        const remaining = KITCHEN_ORDER_TIMEOUT - elapsed;
        
        if (remaining > 0) {
          set(state => ({
            orderCountdowns: {
              ...state.orderCountdowns,
              [order.id]: remaining,
            },
          }));
        }
      }
    });

    if (Object.keys(get().orderCountdowns).length > 0 && !get().countdownInterval) {
      const interval = setInterval(() => {
        set(state => {
          const newCountdowns: Record<string, number> = {};
          for (const [id, remaining] of Object.entries(state.orderCountdowns)) {
            const newRemaining = remaining - 1000;
            if (newRemaining > 0) {
              newCountdowns[id] = newRemaining;
            } else {
              delete newCountdowns[id];
            }
          }
          return { orderCountdowns: newCountdowns };
        });
      }, 1000);
      set({ countdownInterval: interval });
    }
  },

  stopAllCountdowns: () => {
    if (get().countdownInterval) {
      clearInterval(get().countdownInterval!);
      set({ countdownInterval: null, orderCountdowns: {} });
    }
  },

  checkLowStock: () => {
    const { menuItems } = get();
    const LOW_STOCK_THRESHOLD = 10;
    return menuItems.filter(item => item.stock <= LOW_STOCK_THRESHOLD);
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const useMenuItems = () => useDiningStore(state => state.menuItems);
export const useOrders = () => useDiningStore(state => state.orders);
export const useKitchenQueue = () => useDiningStore(state => state.kitchenQueue);
export const useSelectedOrder = () => useDiningStore(state => state.selectedOrder);
export const useSelectedMenuItems = () => useDiningStore(state => state.selectedMenuItems);
export const useDiningFilters = () => useDiningStore(state => state.filters);
export const useDiningLoading = () => useDiningStore(state => state.isLoading);
export const useDiningError = () => useDiningStore(state => state.error);
export const useOrderCountdown = (orderId: string) => 
  useDiningStore(state => state.orderCountdowns[orderId] || 0);

export const getOrderStatusBadge = (status: OrderStatus): { label: string; color: string } => {
  const statusConfig: Record<OrderStatus, { label: string; color: string }> = {
    pending: { label: '待处理', color: 'bg-yellow-100 text-yellow-800' },
    preparing: { label: '制作中', color: 'bg-blue-100 text-blue-800' },
    ready: { label: '已就绪', color: 'bg-green-100 text-green-800' },
    served: { label: '已送达', color: 'bg-gray-100 text-gray-800' },
    completed: { label: '已完成', color: 'bg-emerald-100 text-emerald-800' },
    cancelled: { label: '已取消', color: 'bg-red-100 text-red-800' },
    escalated: { label: '已升级', color: 'bg-orange-100 text-orange-800' },
  };
  return statusConfig[status];
};

export const getOrderTypeLabel = (type: OrderType): string => {
  const typeLabels: Record<OrderType, string> = {
    'dine-in': '餐厅用餐',
    'takeout': '外卖',
    'delivery': '外送',
    'room-service': '客房送餐',
  };
  return typeLabels[type] || type;
};

export const getMenuItemById = (menuItemId: string): MenuItem | undefined => {
  const { menuItems } = useDiningStore.getState();
  return menuItems.find(m => m.id === menuItemId);
};

export const getOrderById = (orderId: string): Order | undefined => {
  const { orders } = useDiningStore.getState();
  return orders.find(o => o.id === orderId);
};
