import { useState, useEffect, useMemo } from 'react';
import {
  UtensilsCrossed,
  BedDouble,
  Plus,
  Minus,
  Search,
  ShoppingCart,
  Trash2,
  Clock,
  MapPin,
  CheckCircle,
  Flame,
  Star,
  Package,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import dayjs from 'dayjs';
import type { MenuItem, OrderType } from '@/types';
import { useDiningStore } from '@/store/useDiningStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Alert, Toast } from '@/components/ui/Alert';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/utils';

const MENU_CATEGORIES = [
  { id: 'all', name: '全部', icon: '🍽️' },
  { id: '热菜', name: '热菜', icon: '🍲' },
  { id: '凉菜', name: '凉菜', icon: '🥗' },
  { id: '汤类', name: '汤品', icon: '🍜' },
  { id: '主食', name: '主食', icon: '🍚' },
  { id: '甜点', name: '甜点', icon: '🍰' },
  { id: '饮品', name: '饮品', icon: '🥤' },
];

const AREAS = [
  { id: 'hall', name: '大厅', tables: 12 },
  { id: 'room-a', name: '包间A', tables: 3 },
  { id: 'room-b', name: '包间B', tables: 3 },
  { id: 'terrace', name: '露台', tables: 6 },
];

const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00',
];

type SortType = 'sold' | 'rating' | 'stock';

export default function Dining() {
  const [activeTab, setActiveTab] = useState<'dine-in' | 'room-service'>('dine-in');
  const [selectedArea, setSelectedArea] = useState('hall');
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [selectedTime, setSelectedTime] = useState('12:00');
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [roomNumber, setRoomNumber] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('sold');
  const [recommendSort, setRecommendSort] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    menuItems,
    selectedMenuItems,
    orders,
    fetchMenuItems,
    fetchOrders,
    addMenuItemToOrder,
    removeMenuItemFromOrder,
    updateMenuItemQuantity,
    calculateTotal,
    clearSelectedItems,
    createOrder,
    isLoading,
    error,
  } = useDiningStore();

  useEffect(() => {
    useDiningStore.getState().fetchMenuItems();
    useDiningStore.getState().fetchOrders();
  }, []);

  const bookedTables = useMemo(() => {
    const booked = new Set<string>();
    orders.forEach(order => {
      if (
        order.type === 'dine-in' &&
        order.tableNumber &&
        dayjs(order.createdAt).format('YYYY-MM-DD') === selectedDate
      ) {
        booked.add(order.tableNumber);
      }
    });
    return booked;
  }, [orders, selectedDate]);

  const areaTables = useMemo(() => {
    const area = AREAS.find(a => a.id === selectedArea);
    if (!area) return [];
    const prefix = area.id === 'hall' ? 'H' : area.id === 'room-a' ? 'A' : area.id === 'room-b' ? 'B' : 'T';
    return Array.from({ length: area.tables }, (_, i) => ({
      id: `${prefix}${String(i + 1).padStart(2, '0')}`,
      number: i + 1,
      isBooked: bookedTables.has(`${prefix}${String(i + 1).padStart(2, '0')}`),
    }));
  }, [selectedArea, bookedTables]);

  const filteredMenuItems = useMemo(() => {
    let items = [...menuItems];
    if (selectedCategory !== 'all') {
      items = items.filter(m => m.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        m => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
      );
    }
    if (recommendSort) {
      if (sortBy === 'sold') {
        items.sort((a, b) => b.soldCount - a.soldCount);
      } else if (sortBy === 'rating') {
        items.sort((a, b) => b.rating - a.rating);
      } else {
        items.sort((a, b) => b.stock - a.stock);
      }
    }
    return items;
  }, [menuItems, selectedCategory, searchQuery, recommendSort, sortBy]);

  const subtotal = calculateTotal();
  const serviceCharge = Math.round(subtotal * 0.1);
  const totalAmount = subtotal + serviceCharge;

  const getItemQuantity = (menuItemId: string) => {
    const item = selectedMenuItems.find(i => i.menuItemId === menuItemId);
    return item?.quantity || 0;
  };

  const handleAddItem = (menuItem: MenuItem) => {
    if (menuItem.stock <= 0) return;
    addMenuItemToOrder(menuItem, 1);
  };

  const handleSubmitOrder = async () => {
    if (selectedMenuItems.length === 0) return;
    if (activeTab === 'dine-in' && !selectedTable) return;
    if (activeTab === 'room-service' && !roomNumber) return;

    setSubmitting(true);
    try {
      const orderType: OrderType = activeTab;
      const now = new Date();
      await createOrder({
        orderNumber: `OD${dayjs().format('YYYYMMDDHHmmss')}${Math.floor(Math.random() * 1000)}`,
        type: orderType,
        status: 'pending',
        tableNumber: activeTab === 'dine-in' ? selectedTable || undefined : undefined,
        roomNumber: activeTab === 'room-service' ? roomNumber : undefined,
        items: selectedMenuItems,
        subtotal,
        tax: 0,
        serviceCharge,
        discount: 0,
        totalAmount,
        paidAmount: 0,
        paymentStatus: 'unpaid',
        notes: activeTab === 'room-service' && deliveryTime ? `预计送达: ${deliveryTime}` : undefined,
        placedAt: now.toISOString(),
      });
      setShowSuccess(true);
      setSelectedTable(null);
      setRoomNumber('');
      setDeliveryTime('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const renderSpiceLevel = (level?: number) => {
    if (!level) return null;
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: level }).map((_, i) => (
          <Flame key={i} className="w-3 h-3 text-red-500 fill-red-500" />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-950 p-6">
      <div className="max-w-[1800px] mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display">
            餐饮服务
          </h1>
          <p className="text-primary-500 dark:text-primary-400 mt-1">
            预订餐厅或选择客房送餐，享受美味佳肴
          </p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('dine-in')}
            className={cn(
              'flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300',
              activeTab === 'dine-in'
                ? 'bg-gradient-to-r from-primary-700 to-primary-800 text-white shadow-lg shadow-primary-500/20'
                : 'bg-white dark:bg-primary-900 text-primary-600 dark:text-primary-300 border border-primary-200 dark:border-primary-800 hover:border-gold-400'
            )}
          >
            <UtensilsCrossed className="w-5 h-5" />
            餐厅用餐
          </button>
          <button
            onClick={() => setActiveTab('room-service')}
            className={cn(
              'flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300',
              activeTab === 'room-service'
                ? 'bg-gradient-to-r from-primary-700 to-primary-800 text-white shadow-lg shadow-primary-500/20'
                : 'bg-white dark:bg-primary-900 text-primary-600 dark:text-primary-300 border border-primary-200 dark:border-primary-800 hover:border-gold-400'
            )}
          >
            <BedDouble className="w-5 h-5" />
            客房送餐
          </button>
        </div>

        {error && (
          <Alert variant="error" title="错误" description={error} dismissible className="mb-6" />
        )}

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {activeTab === 'dine-in' ? '预订信息' : '送餐信息'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeTab === 'dine-in' ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                          选择区域
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {AREAS.map(area => (
                            <button
                              key={area.id}
                              onClick={() => {
                                setSelectedArea(area.id);
                                setSelectedTable(null);
                              }}
                              className={cn(
                                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                                selectedArea === area.id
                                  ? 'bg-gold-500 text-primary-900'
                                  : 'bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-300 hover:bg-primary-200'
                              )}
                            >
                              {area.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                          用餐日期
                        </label>
                        <Input
                          type="date"
                          value={selectedDate}
                          onChange={e => {
                            setSelectedDate(e.target.value);
                            setSelectedTable(null);
                          }}
                          min={dayjs().format('YYYY-MM-DD')}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                          用餐时段
                        </label>
                        <Select
                          value={selectedTime}
                          onChange={e => setSelectedTime(e.target.value)}
                          options={TIME_SLOTS.map(t => ({ value: t, label: t }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                          当前选择
                        </label>
                        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-50 dark:bg-gold-900/20 border border-gold-200 dark:border-gold-800">
                          <MapPin className="w-4 h-4 text-gold-600" />
                          <span className="text-sm font-medium text-gold-700 dark:text-gold-400">
                            {selectedTable
                              ? `${AREAS.find(a => a.id === selectedArea)?.name} - ${selectedTable}号桌`
                              : '请选择餐桌'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-sm font-medium text-primary-700 dark:text-primary-300">
                          餐桌选择
                        </label>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-emerald-500" />
                            <span className="text-primary-500">空闲</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-orange-500" />
                            <span className="text-primary-500">已预订</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-gold-500 ring-2 ring-gold-300" />
                            <span className="text-primary-500">已选</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3 p-4 rounded-xl bg-primary-50 dark:bg-primary-800/30">
                        {areaTables.map(table => (
                          <button
                            key={table.id}
                            disabled={table.isBooked}
                            onClick={() => setSelectedTable(table.id)}
                            className={cn(
                              'relative aspect-square rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200',
                              table.isBooked
                                ? 'bg-orange-500/20 text-orange-400 cursor-not-allowed border-2 border-orange-300/50'
                                : selectedTable === table.id
                                ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-primary-900 ring-4 ring-gold-300 scale-110 shadow-lg'
                                : 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white hover:scale-105 hover:shadow-lg border-2 border-emerald-300'
                            )}
                          >
                            {table.number}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                        房间号
                      </label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="请输入房间号，如 508"
                        value={roomNumber}
                        onChange={e => setRoomNumber(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                        预计送达时间
                      </label>
                      <Input
                        type="time"
                        value={deliveryTime}
                        onChange={e => setDeliveryTime(e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 flex-1">
                        <Clock className="w-4 h-4 text-sky-600" />
                        <span className="text-sm font-medium text-sky-700 dark:text-sky-400">
                          {roomNumber ? `${roomNumber}号房` : '请输入房间号'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>菜单浏览</CardTitle>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="recommendSort"
                        checked={recommendSort}
                        onChange={e => setRecommendSort(e.target.checked)}
                        className="w-4 h-4 rounded text-gold-500 focus:ring-gold-400"
                      />
                      <label htmlFor="recommendSort" className="text-sm text-primary-600 dark:text-primary-300 flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-gold-500" />
                        智能推荐
                      </label>
                    </div>
                    {recommendSort && (
                      <Select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value as SortType)}
                        options={[
                          { value: 'sold', label: '按销量' },
                          { value: 'rating', label: '按评分' },
                          { value: 'stock', label: '按库存' },
                        ]}
                        size="sm"
                        className="w-32"
                      />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-12 md:col-span-2">
                    <div className="space-y-2 sticky top-4">
                      {MENU_CATEGORIES.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={cn(
                            'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200',
                            selectedCategory === cat.id
                              ? 'bg-gradient-to-r from-primary-700 to-primary-800 text-white shadow-lg'
                              : 'bg-primary-50 dark:bg-primary-800/30 text-primary-600 dark:text-primary-300 hover:bg-primary-100'
                          )}
                        >
                          <span className="text-xl">{cat.icon}</span>
                          <span className="font-medium text-sm">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-12 md:col-span-10">
                    <div className="mb-4">
                      <Input
                        placeholder="搜索菜品名称或描述..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        showSearchIcon
                      />
                    </div>

                    {isLoading ? (
                      <div className="text-center py-12 text-primary-500">加载中...</div>
                    ) : filteredMenuItems.length === 0 ? (
                      <div className="text-center py-12 text-primary-500">暂无菜品</div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredMenuItems.map(item => {
                          const qty = getItemQuantity(item.id);
                          return (
                            <div
                              key={item.id}
                              className="group rounded-2xl bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-800 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                              <div className="relative h-40 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-800 dark:to-primary-700 overflow-hidden">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                  onError={e => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                                <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                                  {item.isRecommended && (
                                    <Badge variant="gold" size="sm">
                                      <Star className="w-3 h-3 mr-0.5 fill-current" />
                                      推荐
                                    </Badge>
                                  )}
                                  {item.isVegetarian && (
                                    <Badge variant="success" size="sm">素</Badge>
                                  )}
                                  {renderSpiceLevel(item.spiceLevel)}
                                </div>
                                <div className="absolute top-2 right-2">
                                  <Badge
                                    variant={item.stock > 10 ? 'success' : item.stock > 0 ? 'warning' : 'danger'}
                                    size="sm"
                                  >
                                    <Package className="w-3 h-3 mr-0.5" />
                                    {item.stock}份
                                  </Badge>
                                </div>
                              </div>
                              <div className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="font-bold text-primary-900 dark:text-white">
                                    {item.name}
                                  </h3>
                                  <div className="flex items-center gap-0.5 text-gold-500 text-xs">
                                    <Star className="w-3 h-3 fill-current" />
                                    <span>{item.rating.toFixed(1)}</span>
                                  </div>
                                </div>
                                <p className="text-xs text-primary-500 dark:text-primary-400 mt-1 line-clamp-1">
                                  {item.description}
                                </p>
                                <div className="flex items-center justify-between mt-3">
                                  <div>
                                    <span className="text-xl font-bold text-gold-600 dark:text-gold-400">
                                      ¥{item.price}
                                    </span>
                                    <span className="text-xs text-primary-400 ml-2">
                                      <TrendingUp className="w-3 h-3 inline mr-0.5" />
                                      已售{item.soldCount}
                                    </span>
                                  </div>
                                  {qty === 0 ? (
                                    <Button
                                      size="icon"
                                      variant="secondary"
                                      onClick={() => handleAddItem(item)}
                                      disabled={item.stock <= 0}
                                    >
                                      <Plus className="w-4 h-4" />
                                    </Button>
                                  ) : (
                                    <div className="flex items-center gap-1 bg-primary-50 dark:bg-primary-800 rounded-xl p-1">
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => {
                                          if (qty === 1) {
                                            removeMenuItemFromOrder(item.id);
                                          } else {
                                            updateMenuItemQuantity(item.id, qty - 1);
                                          }
                                        }}
                                        className="!p-1.5"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </Button>
                                      <span className="w-6 text-center font-bold text-primary-900 dark:text-white text-sm">
                                        {qty}
                                      </span>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => handleAddItem(item)}
                                        disabled={qty >= item.stock}
                                        className="!p-1.5"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-4">
            <div className="sticky top-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5" />
                      订单汇总
                    </CardTitle>
                    {selectedMenuItems.length > 0 && (
                      <Badge variant="gold" size="lg">
                        {selectedMenuItems.reduce((sum, i) => sum + i.quantity, 0)}件
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedMenuItems.length === 0 ? (
                    <div className="text-center py-12">
                      <ShoppingCart className="w-16 h-16 mx-auto text-primary-200 dark:text-primary-700 mb-4" />
                      <p className="text-primary-500 dark:text-primary-400">购物车是空的</p>
                      <p className="text-xs text-primary-400 mt-1">请从上方菜单选择菜品</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-3 max-h-80 overflow-y-auto pr-2 mb-4">
                        {selectedMenuItems.map(item => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 p-3 rounded-xl bg-primary-50 dark:bg-primary-800/30"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-primary-900 dark:text-white text-sm truncate">
                                {item.menuItemName}
                              </div>
                              <div className="text-xs text-primary-500 mt-0.5">
                                ¥{item.unitPrice} × {item.quantity}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 bg-white dark:bg-primary-900 rounded-lg p-0.5">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  if (item.quantity === 1) {
                                    removeMenuItemFromOrder(item.menuItemId);
                                  } else {
                                    updateMenuItemQuantity(item.menuItemId, item.quantity - 1);
                                  }
                                }}
                                className="!p-1"
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-5 text-center font-bold text-primary-900 dark:text-white text-xs">
                                {item.quantity}
                              </span>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => addMenuItemToOrder(
                                  menuItems.find(m => m.id === item.menuItemId)!,
                                  1
                                )}
                                className="!p-1"
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-gold-600 dark:text-gold-400 text-sm">
                                ¥{item.subtotal}
                              </div>
                              <button
                                onClick={() => removeMenuItemFromOrder(item.menuItemId)}
                                className="text-xs text-red-500 hover:text-red-600 flex items-center gap-0.5 ml-auto mt-0.5"
                              >
                                <Trash2 className="w-3 h-3" />
                                移除
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2 py-4 border-t border-b border-primary-200 dark:border-primary-800">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-primary-500 dark:text-primary-400">菜品小计</span>
                          <span className="font-medium text-primary-900 dark:text-white">¥{subtotal}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-primary-500 dark:text-primary-400">服务费 (10%)</span>
                          <span className="font-medium text-primary-900 dark:text-white">¥{serviceCharge}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <span className="font-bold text-primary-900 dark:text-white">应付总计</span>
                          <span className="text-2xl font-bold bg-gradient-to-r from-gold-500 to-gold-600 bg-clip-text text-transparent">
                            ¥{totalAmount}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3 mt-4">
                        <Button
                          variant="primary"
                          size="lg"
                          fullWidth
                          onClick={handleSubmitOrder}
                          isLoading={submitting}
                          disabled={
                            (activeTab === 'dine-in' && !selectedTable) ||
                            (activeTab === 'room-service' && !roomNumber)
                          }
                        >
                          <CheckCircle className="w-5 h-5" />
                          提交订单
                        </Button>
                        <Button
                          variant="outline"
                          fullWidth
                          onClick={clearSelectedItems}
                        >
                          <Trash2 className="w-4 h-4" />
                          清空购物车
                        </Button>
                      </div>

                      {activeTab === 'dine-in' && !selectedTable && (
                        <p className="text-xs text-amber-600 mt-3 text-center">
                          请先选择用餐餐桌
                        </p>
                      )}
                      {activeTab === 'room-service' && !roomNumber && (
                        <p className="text-xs text-amber-600 mt-3 text-center">
                          请先输入送餐房间号
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {showSuccess && (
        <Toast
          variant="success"
          title="订单提交成功"
          description="您的订单已提交，厨房正在准备中"
          duration={4000}
          onClose={() => setShowSuccess(false)}
        />
      )}
    </div>
  );
}
