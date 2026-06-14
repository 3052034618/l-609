import { useState, useEffect, useMemo } from 'react';
import {
  ChefHat,
  Clock,
  AlertTriangle,
  CheckCircle,
  PlayCircle,
  UtensilsCrossed,
  BedDouble,
  Timer,
  RefreshCw,
  Filter,
  Zap,
} from 'lucide-react';
import dayjs from 'dayjs';
import type { Order, OrderStatus, OrderType } from '@/types';
import { useDiningStore, getOrderStatusBadge, getOrderTypeLabel } from '@/store/useDiningStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { Select } from '@/components/ui/Select';
import { KITCHEN_ORDER_TIMEOUT } from '@/services/booking.service';
import { cn } from '@/lib/utils';

type FilterType = 'all' | OrderType;

export default function KitchenOrders() {
  const [now, setNow] = useState(Date.now());
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [priorityEscalated, setPriorityEscalated] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const {
    orders,
    kitchenQueue,
    fetchOrders,
    fetchKitchenQueue,
    updateOrderStatus,
    startAllCountdowns,
    isLoading,
  } = useDiningStore();

  useEffect(() => {
    useDiningStore.getState().fetchOrders();
    useDiningStore.getState().fetchKitchenQueue();
    useDiningStore.getState().startAllCountdowns();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    await fetchKitchenQueue();
    setRefreshing(false);
  };

  const getElapsedTime = (createdAt: string) => {
    const created = new Date(createdAt).getTime();
    return now - created;
  };

  const getRemainingTime = (createdAt: string) => {
    const elapsed = getElapsedTime(createdAt);
    return Math.max(0, KITCHEN_ORDER_TIMEOUT - elapsed);
  };

  const isEscalated = (order: Order) => {
    if (order.status === 'escalated') return true;
    return getElapsedTime(order.createdAt) >= KITCHEN_ORDER_TIMEOUT;
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const getTimerColor = (remaining: number, escalated: boolean) => {
    if (escalated || remaining <= 60 * 1000) return 'text-red-500';
    if (remaining <= 5 * 60 * 1000) return 'text-amber-500';
    if (remaining <= 10 * 60 * 1000) return 'text-orange-500';
    return 'text-emerald-500';
  };

  const getTimerBgColor = (remaining: number, escalated: boolean) => {
    if (escalated || remaining <= 60 * 1000) return 'bg-red-500';
    if (remaining <= 5 * 60 * 1000) return 'bg-amber-500';
    if (remaining <= 10 * 60 * 1000) return 'bg-orange-500';
    return 'bg-emerald-500';
  };

  const stats = useMemo(() => {
    const todayOrders = orders.filter(o =>
      dayjs(o.createdAt).isSame(dayjs(), 'day')
    );
    return {
      pending: kitchenQueue.filter(o => (o.status === 'pending') && !isEscalated(o)).length,
      preparing: kitchenQueue.filter(o => o.status === 'preparing').length,
      ready: orders.filter(o =>
        o.status === 'ready' && dayjs(o.createdAt).isSame(dayjs(), 'day')
      ).length,
      completedToday: todayOrders.filter(o =>
        o.status === 'served' || o.status === 'completed'
      ).length,
      escalated: kitchenQueue.filter(o => isEscalated(o)).length,
    };
  }, [orders, kitchenQueue, now]);

  const displayOrders = useMemo(() => {
    let list = [...kitchenQueue];

    list = list.map(order => ({
      ...order,
      effectiveStatus: (isEscalated(order) ? 'escalated' : order.status) as OrderStatus,
    }));

    if (filterType !== 'all') {
      list = list.filter(o => o.type === filterType);
    }

    if (priorityEscalated) {
      list.sort((a, b) => {
        const aEsc = isEscalated(a);
        const bEsc = isEscalated(b);
        if (aEsc && !bEsc) return -1;
        if (!aEsc && bEsc) return 1;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
    } else {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }

    return list;
  }, [kitchenQueue, filterType, priorityEscalated, now]);

  const handleStartPreparing = async (orderId: string) => {
    await updateOrderStatus(orderId, 'preparing');
  };

  const handleMarkReady = async (orderId: string) => {
    await updateOrderStatus(orderId, 'ready');
  };

  const getStatusActions = (order: Order) => {
    const escalated = isEscalated(order);

    if (order.status === 'pending' || escalated) {
      return (
        <Button
          variant="primary"
          size="sm"
          onClick={() => handleStartPreparing(order.id)}
          leftIcon={<PlayCircle className="w-4 h-4" />}
        >
          开始制作
        </Button>
      );
    }

    if (order.status === 'preparing') {
      return (
        <Button
          variant="success"
          size="sm"
          onClick={() => handleMarkReady(order.id)}
          leftIcon={<CheckCircle className="w-4 h-4" />}
        >
          出餐完成
        </Button>
      );
    }

    return null;
  };

  const renderOrderCard = (order: Order) => {
    const escalated = isEscalated(order);
    const remaining = getRemainingTime(order.createdAt);
    const elapsed = getElapsedTime(order.createdAt);
    const timerColor = getTimerColor(remaining, escalated);
    const timerBg = getTimerBgColor(remaining, escalated);
    const statusBadge = getOrderStatusBadge(escalated ? 'escalated' : order.status);
    const progress = Math.min(100, (elapsed / KITCHEN_ORDER_TIMEOUT) * 100);

    return (
      <div
        key={order.id}
        className={cn(
          'rounded-2xl overflow-hidden transition-all duration-300',
          escalated
            ? 'ring-2 ring-red-400 shadow-lg shadow-red-500/20'
            : 'bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-800'
        )}
      >
        {escalated && (
          <div className="bg-gradient-to-r from-red-500 via-red-600 to-red-500 px-4 py-2 flex items-center justify-center gap-2 animate-pulse">
            <Zap className="w-4 h-4 text-white fill-white" />
            <span className="text-white font-bold text-sm">
              ⚠️ 主管关注 - 订单已超时
            </span>
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
        )}

        <div className={cn(
          'p-5',
          !escalated && ''
        )}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-primary-900 dark:text-white text-lg">
                  #{order.orderNumber.slice(-8)}
                </span>
                <Badge variant={statusBadge.color.includes('orange') ? 'warning' : statusBadge.color.includes('blue') ? 'info' : statusBadge.color.includes('green') ? 'success' : 'default'} size="sm">
                  {statusBadge.label}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-primary-500 dark:text-primary-400">
                <span className="flex items-center gap-1">
                  {order.type === 'dine-in' ? (
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                  ) : (
                    <BedDouble className="w-3.5 h-3.5" />
                  )}
                  {getOrderTypeLabel(order.type)}
                </span>
                <span>
                  {order.tableNumber && `${order.tableNumber}号桌`}
                  {order.roomNumber && `${order.roomNumber}号房`}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {dayjs(order.createdAt).format('HH:mm:ss')}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className={cn(
                'flex items-center gap-1.5 font-mono font-bold text-xl',
                timerColor
              )}>
                <Timer className={cn('w-5 h-5', escalated && 'animate-pulse')} />
                {escalated ? `+${formatTime(elapsed - KITCHEN_ORDER_TIMEOUT)}` : formatTime(remaining)}
              </div>
            </div>
          </div>

          <div className="mb-4">
            <div className="h-1.5 bg-primary-100 dark:bg-primary-800 rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-1000',
                  timerBg
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-1">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-primary-50 dark:bg-primary-800/30"
              >
                <div className="flex items-center gap-2.5">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm',
                    order.status === 'preparing'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300'
                  )}>
                    {idx + 1}
                  </div>
                  <span className="font-medium text-primary-900 dark:text-white text-sm">
                    {item.menuItemName}
                  </span>
                  {item.notes && (
                    <Badge variant="warning" size="sm">
                      {item.notes}
                    </Badge>
                  )}
                </div>
                <Badge variant="gold" size="md">
                  ×{item.quantity}
                </Badge>
              </div>
            ))}
          </div>

          {order.notes && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span className="font-medium">备注：</span>
                <span>{order.notes}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-primary-100 dark:border-primary-800">
            <div className="text-sm">
              <span className="text-primary-500 dark:text-primary-400">共 </span>
              <span className="font-bold text-primary-900 dark:text-white">
                {order.items.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
              <span className="text-primary-500 dark:text-primary-400"> 道菜 · </span>
              <span className="font-bold text-gold-600 dark:text-gold-400">¥{order.totalAmount}</span>
            </div>
            {getStatusActions(order)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-950 p-6">
      <div className="max-w-[1600px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display flex items-center gap-3">
              <ChefHat className="w-9 h-9 text-gold-500" />
              厨房订单管理
            </h1>
            <p className="text-primary-500 dark:text-primary-400 mt-1">
              实时监控订单状态，高效处理出餐流程
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleRefresh}
            leftIcon={<RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />}
          >
            刷新
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          <StatCard
            title="待处理"
            value={stats.pending}
            color="warning"
            icon={<Clock className="w-6 h-6" />}
          />
          <StatCard
            title="制作中"
            value={stats.preparing}
            color="primary"
            icon={<ChefHat className="w-6 h-6" />}
          />
          <StatCard
            title="已就绪"
            value={stats.ready}
            color="success"
            icon={<CheckCircle className="w-6 h-6" />}
          />
          <StatCard
            title="今日完成"
            value={stats.completedToday}
            color="secondary"
            icon={<UtensilsCrossed className="w-6 h-6" />}
          />
          <StatCard
            title="超时升级"
            value={stats.escalated}
            color="danger"
            icon={<AlertTriangle className="w-6 h-6" />}
          />
        </div>

        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                  筛选：
                </span>
              </div>
              <Select
                value={filterType}
                onChange={e => setFilterType(e.target.value as FilterType)}
                options={[
                  { value: 'all', label: '全部类型' },
                  { value: 'dine-in', label: '餐厅用餐' },
                  { value: 'room-service', label: '客房送餐' },
                  { value: 'takeout', label: '外卖' },
                  { value: 'delivery', label: '外送' },
                ]}
                className="w-40"
                size="sm"
              />
              <div className="flex items-center gap-2 ml-auto">
                <input
                  type="checkbox"
                  id="priorityEscalated"
                  checked={priorityEscalated}
                  onChange={e => setPriorityEscalated(e.target.checked)}
                  className="w-4 h-4 rounded text-red-500 focus:ring-red-400"
                />
                <label
                  htmlFor="priorityEscalated"
                  className="text-sm text-primary-600 dark:text-primary-300 flex items-center gap-1"
                >
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  优先显示超时订单
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <Card>
            <CardContent className="py-16 text-center text-primary-500">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
              加载中...
            </CardContent>
          </Card>
        ) : displayOrders.length === 0 ? (
          <Card>
            <CardContent className="py-20 text-center">
              <ChefHat className="w-20 h-20 mx-auto text-primary-200 dark:text-primary-700 mb-4" />
              <h3 className="text-xl font-bold text-primary-900 dark:text-white mb-2">
                暂无待处理订单
              </h3>
              <p className="text-primary-500 dark:text-primary-400">
                当前没有需要处理的订单，稍作休息吧
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {displayOrders.map(renderOrderCard)}
          </div>
        )}
      </div>
    </div>
  );
}
