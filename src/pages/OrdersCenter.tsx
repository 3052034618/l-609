import { useState, useEffect, useMemo } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Calendar,
  ChevronRight,
  X,
  UtensilsCrossed,
  BedDouble,
  Clock,
  MapPin,
  Phone,
  User,
  FileText,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ChefHat,
} from 'lucide-react';
import dayjs from 'dayjs';
import type { Order, OrderStatus, OrderType } from '@/types';
import { useDiningStore, getOrderStatusBadge, getOrderTypeLabel } from '@/store/useDiningStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/utils';

type FilterStatus = 'all' | OrderStatus;
type FilterType = 'all' | OrderType;

export default function OrdersCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const {
    orders,
    fetchOrders,
    isLoading,
  } = useDiningStore();

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const filteredOrders = useMemo(() => {
    let list = [...orders];

    if (filterStatus !== 'all') {
      list = list.filter(o => o.status === filterStatus);
    }
    if (filterType !== 'all') {
      list = list.filter(o => o.type === filterType);
    }
    if (startDate) {
      list = list.filter(o => dayjs(o.createdAt).isSame(dayjs(startDate), 'day') || dayjs(o.createdAt).isAfter(dayjs(startDate)));
    }
    if (endDate) {
      list = list.filter(o => dayjs(o.createdAt).isSame(dayjs(endDate), 'day') || dayjs(o.createdAt).isBefore(dayjs(endDate).endOf('day')));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(o =>
        o.orderNumber.toLowerCase().includes(q) ||
        (o.guestName && o.guestName.toLowerCase().includes(q)) ||
        (o.tableNumber && o.tableNumber.toLowerCase().includes(q)) ||
        (o.roomNumber && o.roomNumber.toLowerCase().includes(q)) ||
        o.items.some(i => i.menuItemName.toLowerCase().includes(q))
      );
    }

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, filterStatus, filterType, startDate, endDate, searchQuery]);

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
      case 'preparing':
      case 'escalated':
        return <ChefHat className="w-4 h-4" />;
      case 'ready':
      case 'served':
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusVariant = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'preparing':
        return 'info';
      case 'escalated':
        return 'danger';
      case 'ready':
      case 'served':
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'danger';
      default:
        return 'default';
    }
  };

  const stats = useMemo(() => ({
    total: orders.length,
    today: orders.filter(o => dayjs(o.createdAt).isSame(dayjs(), 'day')).length,
    pending: orders.filter(o => o.status === 'pending' || o.status === 'preparing' || o.status === 'escalated').length,
    completed: orders.filter(o => o.status === 'completed' || o.status === 'served').length,
  }), [orders]);

  const renderOrderDetail = () => {
    if (!selectedOrder) return null;

    const statusBadge = getOrderStatusBadge(selectedOrder.status);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white dark:bg-primary-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between px-6 py-4 border-b border-primary-200 dark:border-primary-800">
            <div>
              <h2 className="text-xl font-bold text-primary-900 dark:text-white">
                订单详情
              </h2>
              <p className="text-sm text-primary-500 dark:text-primary-400 mt-0.5">
                #{selectedOrder.orderNumber}
              </p>
            </div>
            <button
              onClick={() => setSelectedOrder(null)}
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors"
            >
              <X className="w-5 h-5 text-primary-500" />
            </button>
          </div>

          <div className="overflow-y-auto max-h-[calc(90vh-80px)] p-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={getStatusVariant(selectedOrder.status)} size="lg" className="gap-2">
                {getStatusIcon(selectedOrder.status)}
                {statusBadge.label}
              </Badge>
              <Badge variant="info" size="lg" className="gap-2">
                {selectedOrder.type === 'dine-in' ? (
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                ) : (
                  <BedDouble className="w-3.5 h-3.5" />
                )}
                {getOrderTypeLabel(selectedOrder.type)}
              </Badge>
              <Badge variant="gold" size="lg">
                {selectedOrder.paymentStatus === 'paid' ? '已支付' : selectedOrder.paymentStatus === 'partial' ? '部分支付' : '未支付'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-800/30 space-y-3">
                <h3 className="font-bold text-primary-900 dark:text-white text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary-500" />
                  基本信息
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-primary-500 dark:text-primary-400 text-xs">下单时间</div>
                      <div className="text-primary-900 dark:text-white font-medium">
                        {dayjs(selectedOrder.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                      </div>
                    </div>
                  </div>
                  {selectedOrder.tableNumber && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-primary-500 dark:text-primary-400 text-xs">餐桌号</div>
                        <div className="text-primary-900 dark:text-white font-medium">
                          {selectedOrder.tableNumber}号桌
                        </div>
                      </div>
                    </div>
                  )}
                  {selectedOrder.roomNumber && (
                    <div className="flex items-start gap-2">
                      <BedDouble className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-primary-500 dark:text-primary-400 text-xs">房间号</div>
                        <div className="text-primary-900 dark:text-white font-medium">
                          {selectedOrder.roomNumber}号房
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-800/30 space-y-3">
                <h3 className="font-bold text-primary-900 dark:text-white text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-primary-500" />
                  客户信息
                </h3>
                <div className="space-y-2 text-sm">
                  {selectedOrder.guestName && (
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-primary-500 dark:text-primary-400 text-xs">客户姓名</div>
                        <div className="text-primary-900 dark:text-white font-medium">
                          {selectedOrder.guestName}
                        </div>
                      </div>
                    </div>
                  )}
                  {selectedOrder.guestPhone && (
                    <div className="flex items-start gap-2">
                      <Phone className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-primary-500 dark:text-primary-400 text-xs">联系电话</div>
                        <div className="text-primary-900 dark:text-white font-medium">
                          {selectedOrder.guestPhone}
                        </div>
                      </div>
                    </div>
                  )}
                  {selectedOrder.paymentMethod && (
                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-primary-500 dark:text-primary-400 text-xs">支付方式</div>
                        <div className="text-primary-900 dark:text-white font-medium">
                          {selectedOrder.paymentMethod === 'card' ? '银行卡' :
                           selectedOrder.paymentMethod === 'alipay' ? '支付宝' :
                           selectedOrder.paymentMethod === 'wechat' ? '微信支付' :
                           selectedOrder.paymentMethod === 'cash' ? '现金' :
                           selectedOrder.paymentMethod === 'bank-transfer' ? '银行转账' : selectedOrder.paymentMethod}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-primary-900 dark:text-white mb-3 flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-primary-500" />
                菜品明细
              </h3>
              <div className="rounded-xl border border-primary-200 dark:border-primary-800 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-primary-50 dark:bg-primary-800/30">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-primary-500 dark:text-primary-400">
                        菜品名称
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-primary-500 dark:text-primary-400">
                        单价
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-primary-500 dark:text-primary-400">
                        数量
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-primary-500 dark:text-primary-400">
                        小计
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary-100 dark:divide-primary-800">
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-primary-900 dark:text-white">
                            {item.menuItemName}
                          </div>
                          {item.notes && (
                            <div className="text-xs text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              {item.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-primary-700 dark:text-primary-300">
                          ¥{item.unitPrice}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="gold" size="sm">×{item.quantity}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold text-primary-900 dark:text-white">
                          ¥{item.subtotal}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-amber-700 dark:text-amber-400">
                      订单备注
                    </div>
                    <div className="text-sm text-amber-600 dark:text-amber-300 mt-1">
                      {selectedOrder.notes}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="p-5 rounded-xl bg-gradient-to-br from-gold-50 to-primary-50 dark:from-gold-900/20 dark:to-primary-800/30 border border-gold-200 dark:border-gold-800">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-primary-600 dark:text-primary-400">菜品小计</span>
                  <span className="font-medium text-primary-900 dark:text-white">¥{selectedOrder.subtotal}</span>
                </div>
                {selectedOrder.tax > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-primary-600 dark:text-primary-400">税费</span>
                    <span className="font-medium text-primary-900 dark:text-white">¥{selectedOrder.tax}</span>
                  </div>
                )}
                {selectedOrder.serviceCharge > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-primary-600 dark:text-primary-400">服务费</span>
                    <span className="font-medium text-primary-900 dark:text-white">¥{selectedOrder.serviceCharge}</span>
                  </div>
                )}
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-primary-600 dark:text-primary-400">优惠折扣</span>
                    <span className="font-medium text-emerald-600">-¥{selectedOrder.discount}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-gold-200 dark:border-gold-800 flex justify-between items-center">
                  <span className="font-bold text-primary-900 dark:text-white">应付总计</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-gold-500 to-gold-600 bg-clip-text text-transparent">
                    ¥{selectedOrder.totalAmount}
                  </span>
                </div>
                {selectedOrder.paidAmount > 0 && (
                  <div className="flex justify-between items-center text-sm pt-2">
                    <span className="text-primary-600 dark:text-primary-400">已支付</span>
                    <span className="font-medium text-emerald-600">¥{selectedOrder.paidAmount}</span>
                  </div>
                )}
                {selectedOrder.totalAmount - selectedOrder.paidAmount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-primary-600 dark:text-primary-400">待支付</span>
                    <span className="font-medium text-red-600">¥{selectedOrder.totalAmount - selectedOrder.paidAmount}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-primary-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-500" />
                时间线
              </h3>
              <div className="relative pl-6 space-y-3">
                <div className="absolute left-2 top-2 bottom-2 w-px bg-primary-200 dark:bg-primary-800" />
                {selectedOrder.placedAt && (
                  <div className="relative">
                    <div className="absolute -left-4 w-3 h-3 rounded-full bg-primary-500 ring-4 ring-white dark:ring-primary-900" />
                    <div className="text-sm">
                      <span className="font-medium text-primary-900 dark:text-white">订单创建</span>
                      <span className="text-primary-500 dark:text-primary-400 ml-2">
                        {dayjs(selectedOrder.placedAt).format('MM-DD HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                )}
                {selectedOrder.confirmedAt && (
                  <div className="relative">
                    <div className="absolute -left-4 w-3 h-3 rounded-full bg-sky-500 ring-4 ring-white dark:ring-primary-900" />
                    <div className="text-sm">
                      <span className="font-medium text-primary-900 dark:text-white">订单确认</span>
                      <span className="text-primary-500 dark:text-primary-400 ml-2">
                        {dayjs(selectedOrder.confirmedAt).format('MM-DD HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                )}
                {selectedOrder.preparedAt && (
                  <div className="relative">
                    <div className="absolute -left-4 w-3 h-3 rounded-full bg-amber-500 ring-4 ring-white dark:ring-primary-900" />
                    <div className="text-sm">
                      <span className="font-medium text-primary-900 dark:text-white">制作完成</span>
                      <span className="text-primary-500 dark:text-primary-400 ml-2">
                        {dayjs(selectedOrder.preparedAt).format('MM-DD HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                )}
                {selectedOrder.servedAt && (
                  <div className="relative">
                    <div className="absolute -left-4 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-primary-900" />
                    <div className="text-sm">
                      <span className="font-medium text-primary-900 dark:text-white">已送达/出餐</span>
                      <span className="text-primary-500 dark:text-primary-400 ml-2">
                        {dayjs(selectedOrder.servedAt).format('MM-DD HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                )}
                {selectedOrder.completedAt && (
                  <div className="relative">
                    <div className="absolute -left-4 w-3 h-3 rounded-full bg-gold-500 ring-4 ring-white dark:ring-primary-900" />
                    <div className="text-sm">
                      <span className="font-medium text-primary-900 dark:text-white">订单完成</span>
                      <span className="text-primary-500 dark:text-primary-400 ml-2">
                        {dayjs(selectedOrder.completedAt).format('MM-DD HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                )}
                {selectedOrder.cancelledAt && (
                  <div className="relative">
                    <div className="absolute -left-4 w-3 h-3 rounded-full bg-red-500 ring-4 ring-white dark:ring-primary-900" />
                    <div className="text-sm">
                      <span className="font-medium text-red-600 dark:text-red-400">订单取消</span>
                      <span className="text-primary-500 dark:text-primary-400 ml-2">
                        {dayjs(selectedOrder.cancelledAt).format('MM-DD HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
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
              <ClipboardList className="w-9 h-9 text-gold-500" />
              订单中心
            </h1>
            <p className="text-primary-500 dark:text-primary-400 mt-1">
              查看所有餐饮订单历史记录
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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-primary-500 dark:text-primary-400">订单总数</p>
              <p className="text-3xl font-bold text-primary-900 dark:text-white mt-1">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-primary-500 dark:text-primary-400">今日订单</p>
              <p className="text-3xl font-bold text-gold-600 dark:text-gold-400 mt-1">{stats.today}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-primary-500 dark:text-primary-400">进行中</p>
              <p className="text-3xl font-bold text-amber-600 mt-1">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-primary-500 dark:text-primary-400">已完成</p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.completed}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="搜索订单号、姓名、桌号、房号或菜品..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  showSearchIcon
                />
              </div>
              <div className="w-44">
                <Select
                  label="订单状态"
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value as FilterStatus)}
                  options={[
                    { value: 'all', label: '全部状态' },
                    { value: 'pending', label: '待处理' },
                    { value: 'preparing', label: '制作中' },
                    { value: 'escalated', label: '已升级' },
                    { value: 'ready', label: '已就绪' },
                    { value: 'served', label: '已送达' },
                    { value: 'completed', label: '已完成' },
                    { value: 'cancelled', label: '已取消' },
                  ]}
                  size="sm"
                />
              </div>
              <div className="w-44">
                <Select
                  label="订单类型"
                  value={filterType}
                  onChange={e => setFilterType(e.target.value as FilterType)}
                  options={[
                    { value: 'all', label: '全部类型' },
                    { value: 'dine-in', label: '餐厅用餐' },
                    { value: 'room-service', label: '客房送餐' },
                    { value: 'takeout', label: '外卖' },
                    { value: 'delivery', label: '外送' },
                  ]}
                  size="sm"
                />
              </div>
              <div className="w-40">
                <Input
                  label="开始日期"
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  size="sm"
                />
              </div>
              <div className="w-40">
                <Input
                  label="结束日期"
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  size="sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-primary-500" />
                {(filterStatus !== 'all' || filterType !== 'all' || startDate || endDate || searchQuery) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFilterStatus('all');
                      setFilterType('all');
                      setStartDate('');
                      setEndDate('');
                      setSearchQuery('');
                    }}
                  >
                    重置筛选
                  </Button>
                )}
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
        ) : filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-20 text-center">
              <ClipboardList className="w-20 h-20 mx-auto text-primary-200 dark:text-primary-700 mb-4" />
              <h3 className="text-xl font-bold text-primary-900 dark:text-white mb-2">
                暂无订单记录
              </h3>
              <p className="text-primary-500 dark:text-primary-400">
                没有找到符合条件的订单，请尝试调整筛选条件
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary-50 dark:bg-primary-800/30 border-b border-primary-200 dark:border-primary-800">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      订单号
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      类型/位置
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      菜品
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      客户
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      下单时间
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      金额
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-100 dark:divide-primary-800">
                  {filteredOrders.map(order => {
                    const statusBadge = getOrderStatusBadge(order.status);
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-primary-50 dark:hover:bg-primary-800/30 transition-colors cursor-pointer"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-primary-900 dark:text-white">
                            #{order.orderNumber.slice(-10)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={order.type === 'dine-in' ? 'info' : 'gold'}
                              size="sm"
                              className="gap-1"
                            >
                              {order.type === 'dine-in' ? (
                                <UtensilsCrossed className="w-3 h-3" />
                              ) : (
                                <BedDouble className="w-3 h-3" />
                              )}
                              {getOrderTypeLabel(order.type)}
                            </Badge>
                            {(order.tableNumber || order.roomNumber) && (
                              <span className="text-sm text-primary-600 dark:text-primary-400">
                                {order.tableNumber && `${order.tableNumber}号桌`}
                                {order.roomNumber && `${order.roomNumber}号房`}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-primary-900 dark:text-white">
                            {order.items.slice(0, 2).map((item, idx) => (
                              <div key={idx} className="truncate max-w-[200px]">
                                {item.menuItemName} ×{item.quantity}
                              </div>
                            ))}
                            {order.items.length > 2 && (
                              <div className="text-xs text-primary-500 dark:text-primary-400">
                                +{order.items.length - 2} 更多菜品
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="text-primary-900 dark:text-white font-medium">
                              {order.guestName || '-'}
                            </div>
                            {order.guestPhone && (
                              <div className="text-xs text-primary-500 dark:text-primary-400">
                                {order.guestPhone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-primary-700 dark:text-primary-300">
                            {dayjs(order.createdAt).format('MM-DD HH:mm')}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-lg font-bold text-gold-600 dark:text-gold-400">
                            ¥{order.totalAmount}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={getStatusVariant(order.status)}
                            size="sm"
                            className="gap-1"
                          >
                            {getStatusIcon(order.status)}
                            {statusBadge.label}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={e => {
                              e.stopPropagation();
                              setSelectedOrder(order);
                            }}
                            rightIcon={<ChevronRight className="w-4 h-4" />}
                          >
                            详情
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-800/30 flex items-center justify-between">
              <span className="text-sm text-primary-500 dark:text-primary-400">
                共 <span className="font-bold text-primary-900 dark:text-white">{filteredOrders.length}</span> 条订单记录
              </span>
            </div>
          </Card>
        )}
      </div>

      {renderOrderDetail()}
    </div>
  );
}
