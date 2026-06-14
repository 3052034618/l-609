import { useEffect, useState, useMemo } from "react";
import dayjs from "dayjs";
import {
  BedDouble,
  UtensilsCrossed,
  Presentation,
  Cpu,
  Zap,
  Calendar,
  RefreshCw,
  Download,
  MapPin,
  Clock,
  AlertTriangle,
  Wrench,
  ClipboardList,
  ChefHat,
  Users2,
  Filter,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { LineChart } from "@/components/charts/LineChart";
import { AreaChart } from "@/components/charts/AreaChart";
import { BarChart } from "@/components/charts/BarChart";
import { PieChart } from "@/components/charts/PieChart";
import {
  useDashboardStore,
  useKPIData,
  useTrendData,
  useRealtimeStatus,
  useDashboardFilters,
  useDashboardLoading,
} from "@/store/useDashboardStore";
import { useCurrentUser } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import type { WorkOrder, Room } from "@/types";
import { mockService } from "@/mock/mock.service";

const areaOptions = [
  { value: "all", label: "全部区域" },
  { value: "main", label: "主楼" },
  { value: "annex", label: "副楼" },
  { value: "villa", label: "别墅区" },
];

const timeRangeOptions = [
  { value: "today", label: "今日" },
  { value: "7d", label: "近7天" },
  { value: "30d", label: "近30天" },
  { value: "custom", label: "自定义" },
];

const granularityOptions = [
  { value: "day", label: "按日" },
  { value: "week", label: "按周" },
  { value: "month", label: "按月" },
];

interface EquipmentAlert {
  id: string;
  name: string;
  location: string;
  priority: "urgent" | "high" | "medium" | "low";
  description: string;
  time: string;
}

interface PendingItem {
  id: string;
  type: "workorder" | "order" | "schedule";
  title: string;
  description: string;
  priority: "urgent" | "high" | "medium" | "low";
  time: string;
}

export default function Dashboard() {
  const user = useCurrentUser();
  const kpiData = useKPIData();
  const trendData = useTrendData();
  const realtimeStatus = useRealtimeStatus();
  const filters = useDashboardFilters();
  const isLoading = useDashboardLoading();
  const dashboardStore = useDashboardStore();

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"pdf" | "excel" | "csv">("pdf");
  const [isExporting, setIsExporting] = useState(false);
  const [timeRange, setTimeRange] = useState<string>(filters.timeRange);
  const [granularity, setGranularity] = useState<string>("day");
  const [equipmentAlerts, setEquipmentAlerts] = useState<EquipmentAlert[]>([]);
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [roomStatusMap, setRoomStatusMap] = useState<Record<number, Room[]>>({});

  useEffect(() => {
    useDashboardStore.getState().fetchAllData();
  }, []);

  useEffect(() => {
    const fetchAdditionalData = async () => {
      const workOrdersResult = mockService.getWorkOrders(undefined, 1, 100);
      const workOrders = workOrdersResult.items || [];

      const alerts: EquipmentAlert[] = workOrders
        .filter((w) => w.status !== "completed" && w.status !== "cancelled")
        .slice(0, 8)
        .map((w) => ({
          id: w.id,
          name: w.equipmentName || "未知设备",
          location: w.location,
          priority: w.priority as EquipmentAlert["priority"],
          description: w.description,
          time: dayjs(w.reportedAt).format("MM-DD HH:mm"),
        }));
      setEquipmentAlerts(alerts);

      const pendingWorkOrders = workOrders
        .filter((w) => w.status !== "completed" && w.status !== "cancelled")
        .slice(0, 3)
        .map((w) => ({
          id: `wo-${w.id}`,
          type: "workorder" as const,
          title: `工单 #${w.workOrderNumber}`,
          description: w.equipmentName ? `${w.equipmentName} - ${w.description}` : w.description,
          priority: w.priority as PendingItem["priority"],
          time: dayjs(w.reportedAt).format("MM-DD HH:mm"),
        }));

      const ordersResult = mockService.getOrders(undefined, undefined, 1, 50);
      const orders = ordersResult.items || [];
      const pendingOrders = orders
        .filter((o) => o.status === "pending" || o.status === "preparing")
        .slice(0, 3)
        .map((o) => ({
          id: `order-${o.id}`,
          type: "order" as const,
          title: `订单 #${o.orderNumber}`,
          description: o.tableNumber ? `桌号 ${o.tableNumber} - ${o.items.length}道菜品` : `${o.items.length}道菜品`,
          priority: (o.status === "pending" ? "high" : "medium") as PendingItem["priority"],
          time: dayjs(o.placedAt).format("MM-DD HH:mm"),
        }));

      const scheduleRequests = await mockService.getScheduleRequests("pending");
      const pendingSchedules = scheduleRequests.slice(0, 3).map((s) => ({
        id: `sched-${s.id}`,
        type: "schedule" as const,
        title: `调班申请 - ${s.staffName}`,
        description: `${s.targetDate} 调至 ${s.targetShiftType === "morning" ? "早班" : s.targetShiftType === "afternoon" ? "中班" : "晚班"}`,
        priority: "medium" as const,
        time: dayjs(s.createdAt).format("MM-DD HH:mm"),
      }));

      setPendingItems([...pendingWorkOrders, ...pendingOrders, ...pendingSchedules]);

      const allRooms = mockService.getRooms() as Room[];
      const floorMap: Record<number, Room[]> = {};
      allRooms.forEach((room) => {
        const floor = room.floor;
        if (!floorMap[floor]) {
          floorMap[floor] = [];
        }
        floorMap[floor].push(room);
      });
      setRoomStatusMap(floorMap);
    };

    fetchAdditionalData();
  }, []);

  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value);
    if (value === "custom") {
      return;
    }
    const now = new Date();
    let start: Date;
    switch (value) {
      case "today":
        start = now;
        break;
      case "7d":
        start = dayjs().subtract(7, "day").toDate();
        break;
      case "30d":
      default:
        start = dayjs().subtract(30, "day").toDate();
        break;
    }
    dashboardStore.setFilters({
      timeRange: value === "today" ? "7d" : (value as "7d" | "30d" | "90d"),
      dateRange: { start, end: now },
    });
  };

  const handleAreaChange = (value: string) => {
    dashboardStore.setFilters({ area: value });
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await dashboardStore.exportMonthlyReport(exportFormat);
      setExportModalOpen(false);
    } catch {
    } finally {
      setIsExporting(false);
    }
  };

  const occupancyChartData = useMemo(() => {
    if (!trendData?.occupancyRate) return [];
    const days = granularity === "day" ? 7 : granularity === "week" ? 30 : 90;
    return trendData.occupancyRate.slice(-days).map((item) => ({
      name: dayjs(item.date).format(granularity === "day" ? "MM/DD" : granularity === "week" ? "MM/DD" : "MM月"),
      入住率: item.value,
    }));
  }, [trendData, granularity]);

  const energyChartData = useMemo(() => {
    if (!trendData?.energyConsumption) return [];
    const days = granularity === "day" ? 7 : granularity === "week" ? 30 : 90;
    return trendData.energyConsumption.slice(-days).map((item, index) => ({
      name: dayjs(item.date).format(granularity === "day" ? "MM/DD" : granularity === "week" ? "MM/DD" : "MM月"),
      电: item.value,
      水: Math.floor(item.value * 0.4 + Math.random() * 100),
      气: Math.floor(item.value * 0.25 + Math.random() * 60),
    }));
  }, [trendData, granularity]);

  const roomTypePieData = useMemo(() => {
    const colors = ["#d4af37", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];
    const result = mockService.getRoomTypes().map((rt, index) => ({
      name: rt.name,
      value: rt.totalRooms,
      color: colors[index % colors.length],
    }));
    return result;
  }, []);

  const diningBarData = useMemo(() => {
    const days = granularity === "day" ? 7 : granularity === "week" ? 4 : 12;
    const data = [];
    const labels = granularity === "day"
      ? Array.from({ length: days }, (_, i) => dayjs().subtract(days - 1 - i, "day").format("MM/DD"))
      : granularity === "week"
        ? Array.from({ length: days }, (_, i) => `第${i + 1}周`)
        : Array.from({ length: days }, (_, i) => `${i + 1}月`);

    for (let i = 0; i < days; i++) {
      data.push({
        name: labels[i],
        餐饮收入: Math.floor(20000 + Math.random() * 30000),
        客房服务: Math.floor(5000 + Math.random() * 10000),
      });
    }
    return data;
  }, [granularity]);

  const getPriorityBadge = (priority: string) => {
    const map: Record<string, { variant: "danger" | "warning" | "gold" | "info"; label: string }> = {
      urgent: { variant: "danger", label: "紧急" },
      high: { variant: "warning", label: "高" },
      medium: { variant: "gold", label: "中" },
      low: { variant: "info", label: "低" },
    };
    const config = map[priority] || map.medium;
    return <Badge variant={config.variant} size="sm" dot pulse>{config.label}</Badge>;
  };

  const getRoomStatusColor = (status: string) => {
    const map: Record<string, string> = {
      available: "bg-emerald-500",
      occupied: "bg-red-500",
      cleaning: "bg-gold-500",
      maintenance: "bg-amber-500",
      reserved: "bg-sky-500",
    };
    return map[status] || "bg-primary-400";
  };

  const getPendingItemIcon = (type: string) => {
    switch (type) {
      case "workorder":
        return <Wrench className="w-4 h-4" />;
      case "order":
        return <ChefHat className="w-4 h-4" />;
      case "schedule":
        return <Users2 className="w-4 h-4" />;
      default:
        return <ClipboardList className="w-4 h-4" />;
    }
  };

  return (
    <AppLayout role={user?.role || "admin"} title="运营数据大屏">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-white font-display flex items-center gap-2">
              <span className="w-1.5 h-8 rounded-full bg-gradient-to-b from-gold-400 to-gold-600" />
              运营数据大屏
            </h1>
            <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">
              {dayjs().format("YYYY年MM月DD日 dddd")} · 实时数据每30秒自动更新
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />}
              onClick={() => dashboardStore.fetchAllData()}
            >
              刷新数据
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => setExportModalOpen(true)}
            >
              导出月度报告
            </Button>
          </div>
        </div>

        <Card variant="default" className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-primary-500 dark:text-primary-400">
              <Filter className="w-4 h-4" />
              <span>筛选条件：</span>
            </div>
            <div className="w-36">
              <Select
                size="sm"
                value={filters.area}
                onChange={(e) => handleAreaChange(e.target.value)}
                options={areaOptions.map((opt) => ({
                  ...opt,
                  icon: opt.value === filters.area ? <MapPin className="w-4 h-4" /> : undefined,
                }))}
              />
            </div>
            <div className="w-36">
              <Select
                size="sm"
                value={timeRange}
                onChange={(e) => handleTimeRangeChange(e.target.value)}
                options={timeRangeOptions.map((opt) => ({
                  ...opt,
                  icon: opt.value === timeRange ? <Calendar className="w-4 h-4" /> : undefined,
                }))}
              />
            </div>
            <div className="w-32">
              <Select
                size="sm"
                value={granularity}
                onChange={(e) => setGranularity(e.target.value)}
                options={granularityOptions.map((opt) => ({
                  ...opt,
                  icon: opt.value === granularity ? <Clock className="w-4 h-4" /> : undefined,
                }))}
              />
            </div>
            <div className="flex-1" />
            {realtimeStatus?.lastUpdated && (
              <div className="flex items-center gap-1.5 text-xs text-primary-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                最后更新：{dayjs(realtimeStatus.lastUpdated).format("HH:mm:ss")}
              </div>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <StatCard
            title="客房入住率"
            value={kpiData?.averageOccupancy || 0}
            suffix="%"
            trend="up"
            trendValue="+2.3%"
            color="primary"
            icon={<BedDouble className="w-6 h-6" />}
            description={`今日入住 ${realtimeStatus?.occupiedRooms || 0} / ${(realtimeStatus?.occupiedRooms || 0) + (realtimeStatus?.availableRooms || 0)} 间`}
          />
          <StatCard
            title="餐饮翻台率"
            value={72}
            suffix="%"
            trend="up"
            trendValue="+5.1%"
            color="secondary"
            icon={<UtensilsCrossed className="w-6 h-6" />}
            description={`活跃订单 ${realtimeStatus?.activeOrders || 0} 单`}
          />
          <StatCard
            title="会议室占用率"
            value={68}
            suffix="%"
            trend="neutral"
            trendValue="0.5%"
            color="success"
            icon={<Presentation className="w-6 h-6" />}
            description="今日预订 12 场会议"
          />
          <StatCard
            title="设备完好率"
            value={94}
            suffix="%"
            trend="down"
            trendValue="-1.2%"
            color="warning"
            icon={<Cpu className="w-6 h-6" />}
            description={`待处理工单 ${realtimeStatus?.pendingWorkOrders || 0} 个`}
          />
          <StatCard
            title="能耗日同比"
            value={3.8}
            suffix="%"
            trend="down"
            trendValue="-2.1%"
            color="danger"
            icon={<Zap className="w-6 h-6" />}
            description="较昨日节能降耗"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LineChart
            title="入住率趋势"
            data={occupancyChartData}
            lines={[
              { key: "入住率", name: "入住率 (%)", color: "#d4af37", strokeWidth: 3, showArea: true },
            ]}
            height={320}
          />
          <AreaChart
            title="能耗趋势（电/水/气）"
            data={energyChartData}
            areas={[
              { key: "电", name: "电 (kWh)", color: "#3b82f6", stacked: true },
              { key: "水", name: "水 (吨)", color: "#10b981", stacked: true },
              { key: "气", name: "气 (m³)", color: "#f59e0b", stacked: true },
            ]}
            height={320}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PieChart
            title="房型分布"
            data={roomTypePieData}
            variant="donut"
            height={320}
            showLabels
          />
          <BarChart
            title="餐饮收入统计"
            data={diningBarData}
            bars={[
              { key: "餐饮收入", name: "餐饮收入 (元)", color: "#d4af37" },
              { key: "客房服务", name: "客房服务 (元)", color: "#3b82f6" },
            ]}
            height={320}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card variant="default" className="hoverable">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <BedDouble className="w-5 h-5 text-gold-500" />
                  房态概览
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500" />空房</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-500" />住人</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-gold-500" />清洁</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-500" />维修</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {Object.entries(roomStatusMap)
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .slice(0, 8)
                  .map(([floor, rooms]) => (
                    <div key={floor} className="flex items-center gap-3">
                      <div className="w-12 text-sm font-semibold text-primary-600 dark:text-primary-400 flex-shrink-0">
                        {floor}F
                      </div>
                      <div className="flex-1 grid grid-cols-8 sm:grid-cols-10 gap-1.5">
                        {rooms.slice(0, 20).map((room) => (
                          <div
                            key={room.id}
                            title={`${room.roomNumber} - ${
                              room.status === "available" ? "空闲" :
                              room.status === "occupied" ? "已入住" :
                              room.status === "cleaning" ? "清洁中" :
                              room.status === "maintenance" ? "维护中" : "已预订"
                            }`}
                            className={cn(
                              "aspect-square rounded-md cursor-pointer transition-all duration-200 hover:scale-110 hover:shadow-md",
                              getRoomStatusColor(room.status),
                              "opacity-90 hover:opacity-100"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card variant="default" className="hoverable">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  设备告警
                </CardTitle>
                <Badge variant="warning" size="sm">
                  {equipmentAlerts.length} 条待处理
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {equipmentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 rounded-xl bg-primary-50 dark:bg-primary-800/50 border border-primary-100 dark:border-primary-700/50 hover:border-gold-300 dark:hover:border-gold-600 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-primary-900 dark:text-white truncate">
                            {alert.name}
                          </span>
                          {getPriorityBadge(alert.priority)}
                        </div>
                        <p className="text-xs text-primary-500 dark:text-primary-400 mt-1 line-clamp-2">
                          {alert.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-primary-400">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{alert.location}</span>
                          <span>·</span>
                          <Clock className="w-3 h-3" />
                          <span>{alert.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {equipmentAlerts.length === 0 && (
                  <div className="text-center py-8 text-primary-400">
                    <Cpu className="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">暂无设备告警</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card variant="default" className="hoverable">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-sky-500" />
                  今日待处理
                </CardTitle>
                <Badge variant="info" size="sm">
                  {pendingItems.length} 项
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {pendingItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-primary-50 dark:bg-primary-800/50 border border-primary-100 dark:border-primary-700/50 hover:border-gold-300 dark:hover:border-gold-600 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "p-1.5 rounded-lg",
                            item.type === "workorder" && "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
                            item.type === "order" && "bg-gold-100 dark:bg-gold-900/30 text-gold-600 dark:text-gold-400",
                            item.type === "schedule" && "bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400",
                          )}>
                            {getPendingItemIcon(item.type)}
                          </span>
                          <span className="font-medium text-sm text-primary-900 dark:text-white truncate">
                            {item.title}
                          </span>
                          {getPriorityBadge(item.priority)}
                        </div>
                        <p className="text-xs text-primary-500 dark:text-primary-400 mt-2 ml-8">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2 ml-8 text-xs text-primary-400">
                          <Clock className="w-3 h-3" />
                          <span>{item.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {pendingItems.length === 0 && (
                  <div className="text-center py-8 text-primary-400">
                    <ClipboardList className="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">暂无待处理事项</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        title="导出月度报告"
        description="选择导出格式，系统将自动生成本月运营数据报告"
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setExportModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="secondary"
              onClick={handleExport}
              isLoading={isExporting}
              leftIcon={<Download className="w-4 h-4" />}
            >
              确认导出
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
              报告月份
            </label>
            <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-800/50 border border-primary-200 dark:border-primary-700 text-sm text-primary-700 dark:text-primary-300">
              {dayjs().format("YYYY年MM月")}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
              导出格式
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "pdf", label: "PDF", desc: "适合打印存档" },
                { value: "excel", label: "Excel", desc: "适合数据分析" },
                { value: "csv", label: "CSV", desc: "适合通用导入" },
              ].map((format) => (
                <button
                  key={format.value}
                  type="button"
                  onClick={() => setExportFormat(format.value as "pdf" | "excel" | "csv")}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all duration-300 text-left",
                    exportFormat === format.value
                      ? "border-gold-400 bg-gold-50 dark:bg-gold-900/20 shadow-lg shadow-gold-500/10"
                      : "border-primary-200 dark:border-primary-700 hover:border-gold-300 dark:hover:border-gold-600"
                  )}
                >
                  <div className={cn(
                    "font-semibold text-base",
                    exportFormat === format.value
                      ? "text-gold-700 dark:text-gold-400"
                      : "text-primary-700 dark:text-primary-300"
                  )}>
                    {format.label}
                  </div>
                  <div className="text-xs text-primary-400 mt-1">
                    {format.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800/50">
            <p className="text-xs text-sky-700 dark:text-sky-400">
              报告将包含以下内容：客房运营数据、餐饮收入统计、能耗分析、设备运维情况、人员绩效评估等核心指标。
            </p>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
