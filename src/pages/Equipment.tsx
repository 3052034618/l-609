import { useState, useEffect } from 'react';
import {
  Wrench,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Camera,
  QrCode,
  X,
  Check,
  ChevronUp,
  MapPin,
  Calendar,
  User,
  FileText,
  AlertCircle,
  Activity,
  Settings,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Plus,
} from 'lucide-react';
import dayjs from 'dayjs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { StatCard } from '@/components/ui/StatCard';
import { Input } from '@/components/ui/Input';
import { mockService } from '@/mock/mock.service';
import { cn } from '@/lib/utils';
import type { Equipment, WorkOrder, EquipmentStatus, WorkOrderStatus } from '@/types';

const statusConfig: Record<EquipmentStatus, { label: string; color: string; dot: string; icon: typeof ShieldCheck }> = {
  normal: { label: '正常', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500', icon: ShieldCheck },
  warning: { label: '告警', color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800', dot: 'bg-amber-500 animate-pulse', icon: ShieldAlert },
  fault: { label: '故障', color: 'text-red-600 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800', dot: 'bg-red-500 animate-pulse', icon: ShieldX },
  maintenance: { label: '维护中', color: 'text-sky-600 bg-sky-50 dark:bg-sky-900/30 border-sky-200 dark:border-sky-800', dot: 'bg-sky-500', icon: Settings },
};

const workOrderStatusConfig: Record<string, { label: string; color: string }> = {
  open: { label: '待处理', color: 'danger' },
  assigned: { label: '已派单', color: 'secondary' },
  'in-progress': { label: '处理中', color: 'warning' },
  in_progress: { label: '处理中', color: 'warning' },
  escalated: { label: '已升级', color: 'danger' },
  completed: { label: '已完成', color: 'success' },
  cancelled: { label: '已取消', color: 'default' },
  pending: { label: '待确认', color: 'secondary' },
};

const priorityConfig = {
  low: { label: '低', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  medium: { label: '中', color: 'bg-amber-100 text-amber-700 dark:bg-amber-800 dark:text-amber-300' },
  high: { label: '高', color: 'bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-300' },
  urgent: { label: '紧急', color: 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-300' },
};

const typeLabels: Record<string, string> = {
  maintenance: '定期维护',
  repair: '故障报修',
  inspection: '巡检',
  installation: '安装调试',
  cleaning: '清洁保养',
};

export default function Equipment() {
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'equipment' | 'workorders'>('equipment');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [woStatusFilter, setWoStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanPhase, setScanPhase] = useState<'scanning' | 'result' | 'form'>('scanning');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [showWorkOrderDetail, setShowWorkOrderDetail] = useState<WorkOrder | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const [repairForm, setRepairForm] = useState({
    equipmentCode: '',
    equipmentName: '',
    location: '',
    type: 'repair' as WorkOrder['type'],
    priority: 'medium' as WorkOrder['priority'],
    description: '',
    reportedBy: '张三',
    reporterPhone: '13800138000',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const eqResult = mockService.getEquipment(undefined, 1, 100);
    setEquipmentList(eqResult.items);
    const woList = mockService.getWorkOrdersList();
    const processed = woList.map(wo => {
      if (['open', 'assigned', 'in-progress', 'in_progress'].includes(wo.status)) {
        const hoursPassed = (Date.now() - new Date(wo.createdAt).getTime()) / (1000 * 60 * 60);
        if (hoursPassed >= 48 && wo.status !== 'escalated') {
          return { ...wo, status: 'escalated' as WorkOrderStatus };
        }
      }
      return wo;
    });
    const sorted = [...processed].sort((a, b) => {
      const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };
      const aWeight = priorityWeight[a.priority] + (a.status === 'escalated' ? 10 : 0);
      const bWeight = priorityWeight[b.priority] + (b.status === 'escalated' ? 10 : 0);
      if (bWeight !== aWeight) return bWeight - aWeight;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    setWorkOrders(sorted);
  };

  const categories = [...new Set(equipmentList.map(e => e.categoryId))];

  const filteredEquipment = equipmentList.filter(eq => {
    const matchStatus = !statusFilter || eq.status === statusFilter;
    const matchCategory = !categoryFilter || eq.categoryId === categoryFilter;
    const matchSearch = !searchQuery ||
      eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      eq.equipmentCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      eq.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchCategory && matchSearch;
  });

  const filteredWorkOrders = workOrders.filter(wo => {
    const matchStatus = !woStatusFilter || wo.status === woStatusFilter;
    const matchSearch = !searchQuery ||
      wo.workOrderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (wo.equipmentName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      wo.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const getHoursSinceCreated = (dateStr: string) => {
    return (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60);
  };

  const startScan = () => {
    setShowScanModal(true);
    setScanPhase('scanning');
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          const randomEq = equipmentList[Math.floor(Math.random() * equipmentList.length)];
          setSelectedEquipment(randomEq);
          setRepairForm(prev => ({
            ...prev,
            equipmentCode: randomEq.equipmentCode,
            equipmentName: randomEq.name,
            location: randomEq.location,
          }));
          setScanPhase('result');
          return 100;
        }
        return prev + 8;
      });
    }, 80);
  };

  const submitWorkOrder = async () => {
    setIsSubmitting(true);
    try {
      const now = new Date().toISOString();
      mockService.createWorkOrder({
        workOrderNumber: `WO${dayjs().format('YYYYMMDDHHmmss')}`,
        type: repairForm.type,
        priority: repairForm.priority,
        status: 'open',
        equipmentId: selectedEquipment?.id,
        equipmentName: repairForm.equipmentName,
        location: repairForm.location,
        reportedBy: repairForm.reportedBy,
        reportedAt: now,
        reporterPhone: repairForm.reporterPhone,
        description: repairForm.description,
        totalCost: 0,
      });
      setShowScanModal(false);
      loadData();
      setRepairForm({
        equipmentCode: '',
        equipmentName: '',
        location: '',
        type: 'repair',
        priority: 'medium',
        description: '',
        reportedBy: '张三',
        reporterPhone: '13800138000',
      });
      setSelectedEquipment(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = {
    totalEquipment: equipmentList.length,
    normalCount: equipmentList.filter(e => e.status === 'normal').length,
    warningCount: equipmentList.filter(e => e.status === 'warning').length,
    faultCount: equipmentList.filter(e => e.status === 'fault').length,
    openWorkOrders: workOrders.filter(w => ['open', 'assigned', 'in-progress', 'in_progress'].includes(w.status)).length,
    escalatedCount: workOrders.filter(w => w.status === 'escalated').length,
    completedToday: workOrders.filter(w => w.status === 'completed' && dayjs(w.completedAt || w.updatedAt).isSame(dayjs(), 'day')).length,
  };

  const escalatedWorkOrders = workOrders.filter(w => w.status === 'escalated');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display">
            设备巡检与工单
          </h1>
          <p className="text-primary-500 dark:text-primary-400 mt-1">
            管理设备状态，处理维护工单
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={!activeTab ? 'primary' : 'outline'}
            onClick={() => setActiveTab('equipment')}
            leftIcon={<Settings className="w-4 h-4" />}
          >
            设备列表
          </Button>
          <Button
            variant={activeTab === 'workorders' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('workorders')}
            leftIcon={<FileText className="w-4 h-4" />}
          >
            工单中心
            {stats.openWorkOrders > 0 && (
              <Badge variant="danger" size="sm" className="ml-1">
                {stats.openWorkOrders}
              </Badge>
            )}
          </Button>
          <Button
            variant="secondary"
            leftIcon={<QrCode className="w-4 h-4" />}
            onClick={startScan}
          >
            扫码报修
          </Button>
        </div>
      </div>

      {escalatedWorkOrders.length > 0 && (
        <Alert
          variant="error"
          title={`${escalatedWorkOrders.length}个工单已超时升级`}
          description="超过48小时未闭环的工单已自动升级至主管处理，请优先关注"
          className="animate-pulse"
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="设备总数"
          value={stats.totalEquipment}
          suffix="台"
          icon={<Settings className="w-6 h-6" />}
          color="primary"
        />
        <StatCard
          title="正常运行"
          value={stats.normalCount}
          suffix="台"
          icon={<CheckCircle2 className="w-6 h-6" />}
          color="success"
          trend="neutral"
          trendValue={`${((stats.normalCount / stats.totalEquipment) * 100).toFixed(1)}%`}
        />
        <StatCard
          title="待处理工单"
          value={stats.openWorkOrders}
          suffix="单"
          icon={<Wrench className="w-6 h-6" />}
          color="warning"
          trend={stats.openWorkOrders > 5 ? 'up' : 'neutral'}
          trendValue={stats.escalatedCount > 0 ? `${stats.escalatedCount}单已升级` : '正常'}
        />
        <StatCard
          title="故障/告警"
          value={stats.faultCount + stats.warningCount}
          suffix="台"
          icon={<AlertTriangle className="w-6 h-6" />}
          color="danger"
          trend={stats.faultCount > 0 ? 'up' : 'down'}
          trendValue={`故障${stats.faultCount} 告警${stats.warningCount}`}
        />
      </div>

      {activeTab === 'equipment' ? (
        <Card>
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <CardTitle>设备管理列表</CardTitle>
                <CardDescription>
                  查看所有设备状态，进行巡检和报修操作
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
                  <Input
                    placeholder="搜索设备名称/编号/位置..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select
                  placeholder="状态筛选"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  options={[
                    { value: 'normal', label: '正常' },
                    { value: 'warning', label: '告警' },
                    { value: 'fault', label: '故障' },
                    { value: 'maintenance', label: '维护中' },
                  ]}
                  wrapperClassName="sm:w-36"
                  clearable
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredEquipment.length === 0 ? (
              <div className="text-center py-12">
                <Settings className="w-16 h-16 mx-auto text-primary-300 mb-4" />
                <p className="text-primary-500 dark:text-primary-400">暂无设备数据</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredEquipment.map(eq => {
                  const status = statusConfig[eq.status];
                  const StatusIcon = status.icon;
                  const nextDate = dayjs(eq.nextMaintenanceDate);
                  const daysUntilNext = nextDate.diff(dayjs(), 'day');
                  const isOverdue = daysUntilNext < 0;
                  const isSoon = daysUntilNext <= 7 && daysUntilNext >= 0;
                  return (
                    <Card
                      key={eq.id}
                      className={cn(
                        'transition-all hover:shadow-lg',
                        eq.status === 'fault' && 'border-red-300 dark:border-red-700',
                        eq.status === 'warning' && 'border-amber-300 dark:border-amber-700'
                      )}
                    >
                      <CardContent className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-primary-900 dark:text-white">{eq.name}</h3>
                              <Badge variant="default" size="sm">{eq.equipmentCode}</Badge>
                            </div>
                            <p className="text-xs text-primary-500">{eq.brand} {eq.model}</p>
                          </div>
                          <div className={cn('px-2.5 py-1 rounded-lg border flex items-center gap-1.5', status.color)}>
                            <span className={cn('w-2 h-2 rounded-full', status.dot)} />
                            <StatusIcon className="w-3.5 h-3.5" />
                            <span className="text-xs font-semibold">{status.label}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex items-center gap-1.5 text-primary-600 dark:text-primary-300">
                            <MapPin className="w-3.5 h-3.5 text-gold-500" />
                            <span className="truncate">{eq.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-primary-600 dark:text-primary-300">
                            <User className="w-3.5 h-3.5 text-gold-500" />
                            <span>{eq.supplier}</span>
                          </div>
                        </div>

                        <div className={cn(
                          'p-3 rounded-lg border-l-4',
                          isOverdue ? 'bg-red-50 dark:bg-red-900/20 border-red-500' :
                          isSoon ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-500' :
                          'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500'
                        )}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Calendar className={cn(
                                'w-4 h-4',
                                isOverdue ? 'text-red-500' : isSoon ? 'text-amber-500' : 'text-emerald-500'
                              )} />
                              <span className="text-xs font-medium text-primary-700 dark:text-primary-200">下次巡检</span>
                            </div>
                            <span className={cn(
                              'text-xs font-bold',
                              isOverdue ? 'text-red-600 dark:text-red-400' :
                              isSoon ? 'text-amber-600 dark:text-amber-400' :
                              'text-emerald-600 dark:text-emerald-400'
                            )}>
                              {isOverdue ? `逾期${-daysUntilNext}天` :
                               isSoon ? `${daysUntilNext}天后` :
                               nextDate.format('MM/DD')}
                            </span>
                          </div>
                          <p className="text-xs text-primary-500 mt-1 ml-6">
                            {nextDate.format('YYYY-MM-DD')} · 已维护{eq.maintenanceCount}次
                          </p>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Activity className="w-4 h-4" />}
                            className="flex-1"
                          >
                            巡检
                          </Button>
                          <Button
                            variant={eq.status === 'fault' || eq.status === 'warning' ? 'danger' : 'warning'}
                            size="sm"
                            leftIcon={<Wrench className="w-4 h-4" />}
                            className="flex-1"
                            onClick={() => {
                              setSelectedEquipment(eq);
                              setRepairForm(prev => ({
                                ...prev,
                                equipmentCode: eq.equipmentCode,
                                equipmentName: eq.name,
                                location: eq.location,
                              }));
                              setScanPhase('form');
                              setShowScanModal(true);
                            }}
                          >
                            报修
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <CardTitle>工单管理中心</CardTitle>
                <CardDescription>
                  按状态筛选工单，超48小时未处理自动升级
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
                  <Input
                    placeholder="搜索工单号/设备/描述..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select
                  placeholder="状态筛选"
                  value={woStatusFilter}
                  onChange={(e) => setWoStatusFilter(e.target.value)}
                  options={[
                    { value: 'open', label: '待处理' },
                    { value: 'in-progress', label: '处理中' },
                    { value: 'escalated', label: '已升级' },
                    { value: 'completed', label: '已完成' },
                  ]}
                  wrapperClassName="sm:w-36"
                  clearable
                />
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Plus className="w-4 h-4" />}
                  onClick={startScan}
                >
                  新建工单
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredWorkOrders.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto text-primary-300 mb-4" />
                <p className="text-primary-500 dark:text-primary-400">暂无工单数据</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredWorkOrders.map(wo => {
                  const hoursPassed = getHoursSinceCreated(wo.createdAt);
                  const isEscalated = wo.status === 'escalated';
                  const isOverdue = hoursPassed >= 48;
                  const woStatus = workOrderStatusConfig[wo.status] || workOrderStatusConfig.open;
                  const priority = priorityConfig[wo.priority];
                  return (
                    <Card
                      key={wo.id}
                      variant="default"
                      className={cn(
                        'transition-all hover:shadow-md cursor-pointer',
                        isEscalated && 'border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-900/10',
                        !isEscalated && wo.priority === 'urgent' && 'border border-amber-300 bg-amber-50/30 dark:border-amber-700 dark:bg-amber-900/10'
                      )}
                      onClick={() => setShowWorkOrderDetail(wo)}
                    >
                      <CardContent>
                        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <Badge variant="default" size="md">{wo.workOrderNumber}</Badge>
                              <Badge variant={woStatus.color as any} size="md" dot pulse={['open', 'assigned'].includes(wo.status)}>
                                {woStatus.label}
                              </Badge>
                              <span className={cn('px-2 py-0.5 rounded text-xs font-semibold', priority.color)}>
                                P{priority.label}
                              </span>
                              <Badge variant="info" size="sm">{typeLabels[wo.type]}</Badge>
                              {isEscalated && (
                                <span className="px-2.5 py-1 bg-red-600 text-white rounded text-xs font-bold flex items-center gap-1 animate-pulse">
                                  <ChevronUp className="w-3 h-3" />
                                  已升级主管
                                </span>
                              )}
                              {!isEscalated && isOverdue && wo.status !== 'completed' && (
                                <span className="px-2 py-0.5 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded text-xs font-semibold">
                                  超时{Math.floor(hoursPassed - 48)}h
                                </span>
                              )}
                            </div>
                            <h3 className="font-semibold text-primary-900 dark:text-white mb-1">
                              {wo.equipmentName || wo.location}
                            </h3>
                            <p className="text-sm text-primary-600 dark:text-primary-300 line-clamp-2">
                              {wo.description}
                            </p>
                          </div>

                          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-end gap-3 lg:w-56 shrink-0">
                            <div className="grid grid-cols-2 sm:grid-cols-1 gap-1 text-xs text-primary-500">
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3 h-3" />
                                <span className="truncate">{wo.location}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <User className="w-3 h-3" />
                                <span>{wo.reportedBy}</span>
                              </div>
                              <div className="flex items-center gap-1.5 sm:justify-end">
                                <Clock className="w-3 h-3" />
                                <span>{dayjs(wo.createdAt).format('MM/DD HH:mm')}</span>
                              </div>
                              <div className="flex items-center gap-1.5 sm:justify-end">
                                <AlertCircle className="w-3 h-3" />
                                <span>{hoursPassed.toFixed(1)}h前</span>
                              </div>
                            </div>
                            <div className="flex gap-2 sm:justify-end w-full sm:w-auto">
                              {['open', 'assigned'].includes(wo.status) && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  接单
                                </Button>
                              )}
                              {['in-progress', 'in_progress'].includes(wo.status) && (
                                <Button
                                  variant="success"
                                  size="sm"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  完成
                                </Button>
                              )}
                            </div>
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
        isOpen={showScanModal}
        onClose={() => { setShowScanModal(false); setSelectedEquipment(null); }}
        title={scanPhase === 'form' ? '创建报修工单' : scanPhase === 'result' ? '设备信息确认' : '扫码报修'}
        size="lg"
      >
        {scanPhase === 'scanning' && (
          <div className="py-8 flex flex-col items-center">
            <div className="relative w-64 h-64 mb-6">
              <div className="absolute inset-0 border-4 border-primary-200 dark:border-primary-700 rounded-2xl" />
              <div className="absolute inset-4 border-2 border-dashed border-gold-400 rounded-xl animate-pulse" />
              <div
                className="absolute left-4 right-4 h-1 bg-gradient-to-r from-transparent via-gold-500 to-transparent rounded-full shadow-lg shadow-gold-500/50"
                style={{ top: `${16 + (scanProgress / 100) * 224}px`, transition: 'top 0.08s linear' }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Camera className="w-16 h-16 text-primary-300" />
              </div>
            </div>
            <p className="text-lg font-semibold text-primary-700 dark:text-primary-200 mb-2">正在扫描设备二维码...</p>
            <p className="text-sm text-primary-500 mb-4">请将设备二维码对准扫描框</p>
            <div className="w-full max-w-xs">
              <div className="h-2 bg-primary-100 dark:bg-primary-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-gold-500 to-gold-600 rounded-full transition-all duration-75"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
              <p className="text-xs text-center text-primary-500 mt-2">{scanProgress}%</p>
            </div>
          </div>
        )}

        {scanPhase === 'result' && selectedEquipment && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center">
                <Check className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-300">扫描成功</h3>
                <p className="text-sm text-emerald-600 dark:text-emerald-400">已识别设备信息</p>
              </div>
            </div>

            <div className="p-4 bg-primary-50 dark:bg-primary-800/30 rounded-xl space-y-3">
              <div className="flex justify-between">
                <span className="text-primary-500">设备名称</span>
                <span className="font-semibold text-primary-900 dark:text-white">{selectedEquipment.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-primary-500">设备编号</span>
                <span className="font-semibold text-primary-900 dark:text-white">{selectedEquipment.equipmentCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-primary-500">所在位置</span>
                <span className="font-semibold text-primary-900 dark:text-white">{selectedEquipment.location}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-primary-500">当前状态</span>
                <span className={cn('px-2 py-0.5 rounded text-xs font-semibold', statusConfig[selectedEquipment.status].color)}>
                  {statusConfig[selectedEquipment.status].label}
                </span>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setScanPhase('scanning')}>重新扫描</Button>
              <Button variant="primary" onClick={() => setScanPhase('form')}>创建报修工单</Button>
            </div>
          </div>
        )}

        {scanPhase === 'form' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                  设备编号
                </label>
                <Input value={repairForm.equipmentCode} disabled placeholder="扫描后自动填充" />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                  设备名称
                </label>
                <Input value={repairForm.equipmentName} disabled placeholder="扫描后自动填充" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                所在位置
              </label>
              <Input value={repairForm.location} disabled placeholder="扫描后自动填充" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                  工单类型
                </label>
                <Select
                  value={repairForm.type}
                  onChange={(e) => setRepairForm(prev => ({ ...prev, type: e.target.value as any }))}
                  options={[
                    { value: 'repair', label: '故障报修' },
                    { value: 'maintenance', label: '定期维护' },
                    { value: 'inspection', label: '巡检登记' },
                    { value: 'cleaning', label: '清洁保养' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                  优先级
                </label>
                <Select
                  value={repairForm.priority}
                  onChange={(e) => setRepairForm(prev => ({ ...prev, priority: e.target.value as any }))}
                  options={[
                    { value: 'low', label: '低 - 不影响使用' },
                    { value: 'medium', label: '中 - 轻微影响' },
                    { value: 'high', label: '高 - 影响运营' },
                    { value: 'urgent', label: '紧急 - 安全隐患' },
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                问题描述 <span className="text-red-500">*</span>
              </label>
              <textarea
                className={cn(
                  'w-full px-3 py-2 rounded-lg border border-primary-200 dark:border-primary-700',
                  'bg-white dark:bg-primary-900 text-primary-900 dark:text-white',
                  'focus:ring-2 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all',
                  'text-sm resize-none min-h-[100px]'
                )}
                placeholder="请详细描述故障现象、发生时间等信息..."
                value={repairForm.description}
                onChange={(e) => setRepairForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                  报修人
                </label>
                <Input
                  value={repairForm.reportedBy}
                  onChange={(e) => setRepairForm(prev => ({ ...prev, reportedBy: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-1.5">
                  联系电话
                </label>
                <Input
                  value={repairForm.reporterPhone}
                  onChange={(e) => setRepairForm(prev => ({ ...prev, reporterPhone: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-primary-100 dark:border-primary-800">
              <Button
                variant="outline"
                onClick={() => { setShowScanModal(false); setSelectedEquipment(null); }}
              >
                <X className="w-4 h-4 mr-1" />
                取消
              </Button>
              <Button
                variant="primary"
                leftIcon={<Wrench className="w-4 h-4" />}
                onClick={submitWorkOrder}
                disabled={!repairForm.description.trim() || isSubmitting}
                isLoading={isSubmitting}
              >
                提交工单
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showWorkOrderDetail !== null}
        onClose={() => setShowWorkOrderDetail(null)}
        title="工单详情"
        size="xl"
      >
        {showWorkOrderDetail && (() => {
          const wo = showWorkOrderDetail;
          const woStatus = workOrderStatusConfig[wo.status] || workOrderStatusConfig.open;
          const priority = priorityConfig[wo.priority];
          const hoursPassed = getHoursSinceCreated(wo.createdAt);
          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default" size="lg">{wo.workOrderNumber}</Badge>
                <Badge variant={woStatus.color as any} size="lg">{woStatus.label}</Badge>
                <span className={cn('px-3 py-1 rounded-lg text-sm font-bold', priority.color)}>
                  优先级: {priority.label}
                </span>
                <Badge variant="info" size="lg">{typeLabels[wo.type]}</Badge>
                {wo.status === 'escalated' && (
                  <span className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm font-bold flex items-center gap-1">
                    <ChevronUp className="w-4 h-4" />
                    主管已介入
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="space-y-3">
                    <h4 className="font-semibold text-primary-800 dark:text-primary-100">基本信息</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-primary-500">关联设备</span>
                        <span className="font-medium text-primary-900 dark:text-white">{wo.equipmentName || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-primary-500">位置</span>
                        <span className="font-medium text-primary-900 dark:text-white">{wo.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-primary-500">报修人</span>
                        <span className="font-medium text-primary-900 dark:text-white">{wo.reportedBy}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-primary-500">联系电话</span>
                        <span className="font-medium text-primary-900 dark:text-white">{wo.reporterPhone || '-'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="space-y-3">
                    <h4 className="font-semibold text-primary-800 dark:text-primary-100">时间线</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-primary-500">创建时间</span>
                        <span className="font-medium">{dayjs(wo.createdAt).format('YYYY-MM-DD HH:mm')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-primary-500">派单时间</span>
                        <span className="font-medium">{wo.assignedAt ? dayjs(wo.assignedAt).format('MM-DD HH:mm') : '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-primary-500">开始处理</span>
                        <span className="font-medium">{wo.startedAt ? dayjs(wo.startedAt).format('MM-DD HH:mm') : '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-primary-500">完成时间</span>
                        <span className="font-medium">{wo.completedAt ? dayjs(wo.completedAt).format('MM-DD HH:mm') : '-'}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-primary-100 dark:border-primary-800">
                        <span className="text-primary-500">已耗时</span>
                        <span className={cn(
                          'font-bold',
                          hoursPassed >= 48 ? 'text-red-600 dark:text-red-400' :
                          hoursPassed >= 24 ? 'text-amber-600 dark:text-amber-400' :
                          'text-emerald-600 dark:text-emerald-400'
                        )}>
                          {hoursPassed.toFixed(1)}小时
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent>
                  <h4 className="font-semibold text-primary-800 dark:text-primary-100 mb-3">问题描述</h4>
                  <p className="text-primary-700 dark:text-primary-200 leading-relaxed bg-primary-50 dark:bg-primary-800/30 p-4 rounded-lg">
                    {wo.description}
                  </p>
                </CardContent>
              </Card>

              {wo.assignedToStaffName && (
                <Card>
                  <CardContent>
                    <h4 className="font-semibold text-primary-800 dark:text-primary-100 mb-3">处理人员</h4>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold">
                        {wo.assignedToStaffName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-primary-900 dark:text-white">{wo.assignedToStaffName}</p>
                        {wo.estimatedCompletionTime && (
                          <p className="text-xs text-primary-500">预计完成: {dayjs(wo.estimatedCompletionTime).format('YYYY-MM-DD')}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {['open', 'assigned', 'in-progress', 'in_progress'].includes(wo.status) && (
                <div className="flex gap-3 justify-end pt-2">
                  {['open', 'assigned'].includes(wo.status) && (
                    <Button variant="primary">开始处理</Button>
                  )}
                  {['in-progress', 'in_progress'].includes(wo.status) && (
                    <Button variant="success">标记完成</Button>
                  )}
                  {wo.status !== 'escalated' && hoursPassed >= 24 && (
                    <Button variant="danger" leftIcon={<ChevronUp className="w-4 h-4" />}>升级主管</Button>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
