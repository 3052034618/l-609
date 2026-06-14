import type { MenuCategory, MenuItem, Order, OrderStatus } from '../../types';
import { mockWaiters, mockGuests } from './users';

const now = new Date();

export const mockMenuCategories: MenuCategory[] = [
  { id: 'cat-001', name: '凉菜', nameEn: 'Cold Dishes', icon: '🥗', sort: 1 },
  { id: 'cat-002', name: '热菜', nameEn: 'Hot Dishes', icon: '🍲', sort: 2 },
  { id: 'cat-003', name: '汤类', nameEn: 'Soups', icon: '🍜', sort: 3 },
  { id: 'cat-004', name: '主食', nameEn: 'Staple Food', icon: '🍚', sort: 4 },
  { id: 'cat-005', name: '饮品', nameEn: 'Beverages', icon: '🥤', sort: 5 },
  { id: 'cat-006', name: '甜点', nameEn: 'Desserts', icon: '🍰', sort: 6 }
];

const menuItemsData = [
  { categoryId: 'cat-001', name: '凉拌黄瓜', nameEn: 'Cucumber Salad', price: 28, cost: 8, desc: '清爽可口的凉拌黄瓜，开胃首选', prepTime: 5, spicy: false, veg: true },
  { categoryId: 'cat-001', name: '口水鸡', nameEn: 'Steamed Chicken with Chili Sauce', price: 68, cost: 25, desc: '四川名菜，麻辣鲜香', prepTime: 15, spicy: true, veg: false, spiceLevel: 3 },
  { categoryId: 'cat-001', name: '凉拌木耳', nameEn: 'Black Fungus Salad', price: 32, cost: 10, desc: '黑木耳配香醋，口感爽脆', prepTime: 8, spicy: false, veg: true },
  { categoryId: 'cat-001', name: '酱牛肉', nameEn: 'Braised Beef in Soy Sauce', price: 88, cost: 35, desc: '精选牛腱子，肉质紧实', prepTime: 120, spicy: false, veg: false },
  
  { categoryId: 'cat-002', name: '宫保鸡丁', nameEn: 'Kung Pao Chicken', price: 58, cost: 20, desc: '经典川菜，鸡肉鲜嫩，花生酥脆', prepTime: 15, spicy: true, veg: false, spiceLevel: 2 },
  { categoryId: 'cat-002', name: '麻婆豆腐', nameEn: 'Mapo Tofu', price: 48, cost: 15, desc: '麻辣鲜香，豆腐嫩滑', prepTime: 12, spicy: true, veg: true, spiceLevel: 3 },
  { categoryId: 'cat-002', name: '红烧肉', nameEn: 'Braised Pork Belly', price: 98, cost: 40, desc: '肥而不腻，入口即化', prepTime: 90, spicy: false, veg: false },
  { categoryId: 'cat-002', name: '清蒸鲈鱼', nameEn: 'Steamed Sea Bass', price: 168, cost: 80, desc: '新鲜鲈鱼，肉质鲜嫩', prepTime: 20, spicy: false, veg: false },
  { categoryId: 'cat-002', name: '糖醋里脊', nameEn: 'Sweet and Sour Pork', price: 68, cost: 28, desc: '外酥里嫩，酸甜可口', prepTime: 18, spicy: false, veg: false },
  { categoryId: 'cat-002', name: '蒜蓉西兰花', nameEn: 'Garlic Broccoli', price: 42, cost: 12, desc: '健康素食，蒜香浓郁', prepTime: 10, spicy: false, veg: true },
  
  { categoryId: 'cat-003', name: '酸辣汤', nameEn: 'Hot and Sour Soup', price: 28, cost: 8, desc: '开胃暖身，酸辣适中', prepTime: 15, spicy: true, veg: false, spiceLevel: 1 },
  { categoryId: 'cat-003', name: '番茄蛋汤', nameEn: 'Tomato and Egg Soup', price: 18, cost: 5, desc: '家常美味，营养丰富', prepTime: 10, spicy: false, veg: true },
  { categoryId: 'cat-003', name: '紫菜蛋花汤', nameEn: 'Seaweed and Egg Soup', price: 22, cost: 6, desc: '清淡鲜美，老少皆宜', prepTime: 8, spicy: false, veg: true },
  { categoryId: 'cat-003', name: '玉米排骨汤', nameEn: 'Corn and Rib Soup', price: 68, cost: 25, desc: '慢火炖煮，汤鲜味美', prepTime: 120, spicy: false, veg: false },
  
  { categoryId: 'cat-004', name: '扬州炒饭', nameEn: 'Yangzhou Fried Rice', price: 38, cost: 10, desc: '配料丰富，粒粒分明', prepTime: 12, spicy: false, veg: false },
  { categoryId: 'cat-004', name: '牛肉面', nameEn: 'Beef Noodle Soup', price: 48, cost: 18, desc: '浓郁牛肉汤底，面条劲道', prepTime: 15, spicy: false, veg: false },
  { categoryId: 'cat-004', name: '小笼包', nameEn: 'Steamed Dumplings', price: 32, cost: 12, desc: '皮薄馅大，汤汁丰富', prepTime: 20, spicy: false, veg: false },
  { categoryId: 'cat-004', name: '白米饭', nameEn: 'White Rice', price: 8, cost: 2, desc: '精选东北大米', prepTime: 25, spicy: false, veg: true },
  
  { categoryId: 'cat-005', name: '鲜榨橙汁', nameEn: 'Fresh Orange Juice', price: 38, cost: 12, desc: '新鲜橙子现榨，富含维C', prepTime: 5, spicy: false, veg: true },
  { categoryId: 'cat-005', name: '拿铁咖啡', nameEn: 'Caffè Latte', price: 42, cost: 15, desc: '意式浓缩配牛奶', prepTime: 5, spicy: false, veg: true },
  { categoryId: 'cat-005', name: '龙井茶', nameEn: 'Longjing Tea', price: 88, cost: 30, desc: '西湖龙井，清香持久', prepTime: 3, spicy: false, veg: true },
  { categoryId: 'cat-005', name: '可乐', nameEn: 'Coca-Cola', price: 18, cost: 5, desc: '冰镇可口可乐', prepTime: 1, spicy: false, veg: true },
  
  { categoryId: 'cat-006', name: '芒果布丁', nameEn: 'Mango Pudding', price: 32, cost: 10, desc: '新鲜芒果制作，香甜顺滑', prepTime: 10, spicy: false, veg: true },
  { categoryId: 'cat-006', name: '提拉米苏', nameEn: 'Tiramisu', price: 58, cost: 22, desc: '意式经典甜品，咖啡香浓', prepTime: 8, spicy: false, veg: false },
  { categoryId: 'cat-006', name: '水果拼盘', nameEn: 'Fruit Platter', price: 68, cost: 25, desc: '时令水果拼盘', prepTime: 10, spicy: false, veg: true },
  { categoryId: 'cat-006', name: '红豆沙', nameEn: 'Red Bean Soup', price: 28, cost: 8, desc: '传统甜品，暖身养胃', prepTime: 60, spicy: false, veg: true }
];

const categoryMap = new Map(mockMenuCategories.map(c => [c.id, c.name]));

export const mockMenuItems: MenuItem[] = menuItemsData.map((item, index) => ({
  id: `menu-${String(index + 1).padStart(3, '0')}`,
  categoryId: item.categoryId,
  category: categoryMap.get(item.categoryId) || '',
  name: item.name,
  nameEn: item.nameEn,
  description: item.desc,
  price: item.price,
  cost: item.cost,
  image: `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400`,
  preparationTime: item.prepTime,
  isAvailable: true,
  isRecommended: index % 5 === 0,
  isSpicy: item.spicy,
  isVegetarian: item.veg,
  spiceLevel: item.spiceLevel,
  stock: Math.floor(Math.random() * 50) + 10,
  soldCount: Math.floor(Math.random() * 500) + 50,
  rating: 4.0 + Math.random(),
  reviewCount: Math.floor(Math.random() * 200) + 10,
  tags: ['招牌菜', '人气菜品', '主厨推荐'].slice(0, Math.floor(Math.random() * 3) + 1),
  createdAt: new Date(now.getTime() - Math.random() * 30 * 86400000).toISOString(),
  updatedAt: now.toISOString()
}));

const generateOrderNumber = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `OD${year}${month}${day}${random}`;
};

const generateOrders = (): Order[] => {
  const orders: Order[] = [];
  const statuses: OrderStatus[] = ['pending', 'preparing', 'served', 'completed', 'cancelled'];
  const types: Order['type'][] = ['dine-in', 'takeout', 'delivery', 'room-service'];
  const paymentStatuses: Order['paymentStatus'][] = ['unpaid', 'partial', 'paid'];

  for (let i = 0; i < 30; i++) {
    const hoursAgo = Math.floor(Math.random() * 48);
    const orderTime = new Date(now.getTime() - hoursAgo * 3600000);
    const waiter = mockWaiters[i % mockWaiters.length];
    const guest = mockGuests[Math.floor(Math.random() * mockGuests.length)];
    const status = hoursAgo > 24 ? 'completed' : statuses[Math.floor(Math.random() * 4)];
    const type = types[Math.floor(Math.random() * types.length)];
    const itemCount = Math.floor(Math.random() * 4) + 2;
    
    const items = [];
    let subtotal = 0;
    
    for (let j = 0; j < itemCount; j++) {
      const menuItem = mockMenuItems[Math.floor(Math.random() * mockMenuItems.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;
      const unitPrice = menuItem.price;
      const itemSubtotal = unitPrice * quantity;
      subtotal += itemSubtotal;
      
      items.push({
        id: `item-${i}-${j}`,
        menuItemId: menuItem.id,
        menuItemName: menuItem.name,
        quantity,
        unitPrice,
        subtotal: itemSubtotal,
        notes: j === 0 && Math.random() > 0.7 ? '不要放葱' : undefined,
        status: status === 'completed' ? 'completed' : undefined
      });
    }

    const tax = Math.floor(subtotal * 0.06);
    const serviceCharge = Math.floor(subtotal * 0.1);
    const discount = Math.random() > 0.7 ? Math.floor(subtotal * 0.1) : 0;
    const totalAmount = subtotal + tax + serviceCharge - discount;
    const paidAmount = status === 'completed' ? totalAmount : Math.floor(totalAmount * Math.random());

    orders.push({
      id: `order-${String(i + 1).padStart(4, '0')}`,
      orderNumber: generateOrderNumber(orderTime),
      type,
      status,
      tableNumber: type === 'dine-in' ? `A${Math.floor(Math.random() * 20) + 1}` : undefined,
      roomNumber: type === 'room-service' ? `${Math.floor(Math.random() * 20) + 3}${String(Math.floor(Math.random() * 30)).padStart(2, '0')}` : undefined,
      userId: guest.id,
      guestName: `${guest.lastName}${guest.firstName}`,
      guestPhone: guest.phone,
      items,
      subtotal,
      tax,
      serviceCharge,
      discount,
      totalAmount,
      paidAmount,
      paymentMethod: status === 'completed' ? ['card', 'alipay', 'wechat', 'cash'][Math.floor(Math.random() * 4)] as any : undefined,
      paymentStatus: paidAmount >= totalAmount ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid',
      waiterId: waiter.id,
      notes: Math.random() > 0.8 ? '请尽快上菜' : undefined,
      placedAt: orderTime.toISOString(),
      confirmedAt: status !== 'pending' && status !== 'cancelled' ? new Date(orderTime.getTime() + 300000).toISOString() : undefined,
      preparedAt: status !== 'pending' && status !== 'preparing' && status !== 'cancelled' ? new Date(orderTime.getTime() + 1200000).toISOString() : undefined,
      servedAt: status === 'served' || status === 'completed' ? new Date(orderTime.getTime() + 2400000).toISOString() : undefined,
      completedAt: status === 'completed' ? new Date(orderTime.getTime() + 3600000).toISOString() : undefined,
      cancelledAt: status === 'cancelled' ? new Date(orderTime.getTime() + 600000).toISOString() : undefined,
      createdAt: orderTime.toISOString(),
      updatedAt: now.toISOString()
    });
  }

  return orders;
};

export const mockOrders: Order[] = generateOrders();

export const getActiveOrders = () => mockOrders.filter(
  o => o.status === 'pending' || o.status === 'preparing' || o.status === 'served'
);

export const getTodayOrders = () => {
  const today = now.toISOString().split('T')[0];
  return mockOrders.filter(o => o.placedAt.startsWith(today));
};

export default {
  categories: mockMenuCategories,
  menuItems: mockMenuItems,
  orders: mockOrders
};
