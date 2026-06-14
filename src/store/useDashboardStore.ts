import { create } from 'zustand';
import dayjs from 'dayjs';
import type {
  KPIData,
  TrendData,
  RealtimeStatus,
  DashboardFilters,
  MonthlyReportData,
} from '../types';
import { mockService } from '../mock/mock.service';
import { exportService } from '../services/export.service';
import { notificationService } from '../services/notification.service';

interface DashboardState {
  kpiData: KPIData | null;
  trendData: TrendData | null;
  realtimeStatus: RealtimeStatus | null;
  filters: DashboardFilters;
  monthlyReport: MonthlyReportData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refreshInterval: NodeJS.Timeout | null;
  autoRefreshEnabled: boolean;

  fetchKPIData: () => Promise<void>;
  fetchTrendData: () => Promise<void>;
  fetchRealtimeStatus: () => Promise<void>;
  fetchMonthlyReport: (month: string) => Promise<void>;
  fetchAllData: () => Promise<void>;
  setFilters: (filters: Partial<DashboardFilters>) => Promise<void>;
  exportMonthlyReport: (format: 'pdf' | 'excel' | 'csv') => Promise<void>;
  setAutoRefresh: (enabled: boolean, intervalMs?: number) => void;
  clearError: () => void;
  resetFilters: () => Promise<void>;
}

const defaultFilters: DashboardFilters = {
  area: 'all',
  dateRange: {
    start: dayjs().subtract(30, 'day').toDate(),
    end: new Date(),
  },
  timeRange: '30d',
};

export const useDashboardStore = create<DashboardState>((set, get) => ({
  kpiData: null,
  trendData: null,
  realtimeStatus: null,
  filters: defaultFilters,
  monthlyReport: null,
  isLoading: false,
  error: null,
  lastUpdated: null,
  refreshInterval: null,
  autoRefreshEnabled: false,

  fetchKPIData: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const data = await mockService.getKPIData({
        dateRange: filters.dateRange,
        area: filters.area,
      });
      set({ kpiData: data, lastUpdated: new Date(), isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取KPI数据失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchTrendData: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const data = await mockService.getTrendData({
        dateRange: filters.dateRange,
        area: filters.area,
        granularity: filters.granularity || 'day',
      });
      set({ trendData: data, lastUpdated: new Date(), isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取趋势数据失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchRealtimeStatus: async () => {
    try {
      const data = await mockService.getRealtimeStatus();
      set({ realtimeStatus: data, lastUpdated: new Date() });
    } catch (error) {
      console.error('获取实时状态失败:', error);
    }
  },

  fetchMonthlyReport: async (month: string) => {
    set({ isLoading: true, error: null });
    try {
      const data = await mockService.getMonthlyReport(month);
      set({ monthlyReport: data, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取月度报告失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchAllData: async () => {
    const { isLoading, filters } = get();
    if (isLoading) return;
    set({ isLoading: true, error: null });
    try {
      const [kpi, trend, realtime] = await Promise.all([
        mockService.getKPIData({
          dateRange: filters.dateRange,
          area: filters.area,
        }),
        mockService.getTrendData({
          dateRange: filters.dateRange,
          area: filters.area,
          granularity: filters.granularity || 'day',
        }),
        mockService.getRealtimeStatus(),
      ]);
      set({
        kpiData: kpi,
        trendData: trend,
        realtimeStatus: realtime,
        lastUpdated: new Date(),
        isLoading: false,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取数据失败';
      set({ error: errorMessage, isLoading: false });
    }
  },

  setFilters: async (filters: Partial<DashboardFilters>) => {
    let newDateRange = filters.dateRange;
    if (filters.timeRange && !filters.dateRange) {
      const end = new Date();
      const start = new Date();
      if (filters.timeRange === '7d') start.setDate(end.getDate() - 6);
      else if (filters.timeRange === '30d') start.setDate(end.getDate() - 29);
      else start.setDate(end.getDate() - 89);
      newDateRange = { start, end };
    }
    set(state => ({
      filters: {
        ...state.filters,
        ...filters,
        ...(newDateRange ? { dateRange: newDateRange } : {}),
      },
    }));
    await get().fetchAllData();
  },

  exportMonthlyReport: async (format: 'pdf' | 'excel' | 'csv') => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const month = dayjs(filters.dateRange.end).format('YYYY年MM月');
      
      const blob = await exportService.exportMonthlyReport(month, format);
      const filename = exportService.generateFilename(`月度运营报告_${month}`, format === 'excel' ? 'xls' : format);
      exportService.downloadFile(blob, filename);
      
      set({ isLoading: false });
      
      notificationService.notify({
        type: 'success',
        title: '导出成功',
        message: `月度报告已成功导出为 ${format.toUpperCase()} 格式`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '导出失败';
      set({ error: errorMessage, isLoading: false });
      
      notificationService.notify({
        type: 'error',
        title: '导出失败',
        message: errorMessage,
      });
      
      throw error;
    }
  },

  setAutoRefresh: (enabled: boolean, intervalMs: number = 30000) => {
    const { refreshInterval } = get();
    
    if (refreshInterval) {
      clearInterval(refreshInterval);
    }

    if (enabled) {
      const interval = setInterval(() => {
        get().fetchRealtimeStatus();
      }, intervalMs);
      
      set({ 
        refreshInterval: interval, 
        autoRefreshEnabled: true 
      });
    } else {
      set({ 
        refreshInterval: null, 
        autoRefreshEnabled: false 
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetFilters: async () => {
    set({ filters: defaultFilters });
    await get().fetchAllData();
  },
}));

export const useKPIData = () => useDashboardStore(state => state.kpiData);
export const useTrendData = () => useDashboardStore(state => state.trendData);
export const useRealtimeStatus = () => useDashboardStore(state => state.realtimeStatus);
export const useDashboardFilters = () => useDashboardStore(state => state.filters);
export const useMonthlyReport = () => useDashboardStore(state => state.monthlyReport);
export const useDashboardLoading = () => useDashboardStore(state => state.isLoading);
export const useDashboardError = () => useDashboardStore(state => state.error);
export const useAutoRefreshEnabled = () => useDashboardStore(state => state.autoRefreshEnabled);
