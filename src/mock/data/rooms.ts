import type { RoomType, Room, RoomStatus } from '../../types';

const now = new Date().toISOString();

export const mockRoomTypes: RoomType[] = [
  {
    id: 'roomtype-001',
    name: '标准大床房',
    nameEn: 'Standard King Room',
    description: '舒适温馨的标准大床房，配备1.8米特大床，适合商务出行和休闲旅客。房间面积28平方米，配备高品质床上用品、高速WiFi、55寸智能电视、独立卫浴等设施。',
    basePrice: 588,
    weekendPrice: 688,
    holidayPrice: 888,
    maxOccupancy: 2,
    area: 28,
    bedType: 'king',
    bedCount: 1,
    floorRange: '3-8层',
    amenities: ['高速WiFi', '55寸智能电视', '迷你吧', '保险箱', '独立卫浴', '吹风机', '电热水壶', '免费矿泉水', '拖鞋', '浴袍'],
    facilities: ['高速WiFi', '55寸智能电视', '迷你吧', '保险箱', '独立卫浴', '空调', '暖气'],
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'
    ],
    cancellationPolicy: '入住前1天18:00前可免费取消',
    refundPolicy: '取消后3个工作日内原路返还',
    totalRooms: 30,
    availableRooms: 8,
    occupancyRate: 73.3,
    rating: 4.6,
    reviewCount: 1256,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'roomtype-002',
    name: '标准双床房',
    nameEn: 'Standard Twin Room',
    description: '宽敞明亮的标准双床房，配备两张1.2米单人床，适合家庭出行或朋友同住。房间面积30平方米，配备独立控制的空调、落地窗采光充足。',
    basePrice: 588,
    weekendPrice: 688,
    holidayPrice: 888,
    maxOccupancy: 2,
    area: 30,
    bedType: 'twin',
    bedCount: 2,
    floorRange: '3-10层',
    amenities: ['高速WiFi', '55寸智能电视', '迷你吧', '保险箱', '独立卫浴', '吹风机', '电热水壶', '免费矿泉水', '拖鞋', '浴袍', '落地窗'],
    facilities: ['高速WiFi', '55寸智能电视', '迷你吧', '保险箱', '独立卫浴', '空调', '暖气', '落地窗'],
    images: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800'
    ],
    cancellationPolicy: '入住前1天18:00前可免费取消',
    refundPolicy: '取消后3个工作日内原路返还',
    totalRooms: 25,
    availableRooms: 6,
    occupancyRate: 76.0,
    rating: 4.5,
    reviewCount: 986,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'roomtype-003',
    name: '豪华大床房',
    nameEn: 'Deluxe King Room',
    description: '豪华舒适的大床房，配备2米特大床，房间位于高楼层，可欣赏城市景观或花园景观。房间面积38平方米，配备浴缸和独立淋浴间。',
    basePrice: 888,
    weekendPrice: 1088,
    holidayPrice: 1388,
    maxOccupancy: 2,
    area: 38,
    bedType: 'king',
    bedCount: 1,
    floorRange: '11-18层',
    amenities: ['高速WiFi', '65寸智能电视', '迷你吧', 'Nespresso咖啡机', '保险箱', '浴缸', '独立淋浴间', '智能马桶', '吹风机', '高端洗浴用品', '浴袍', '拖鞋'],
    facilities: ['高速WiFi', '65寸智能电视', '迷你吧', 'Nespresso咖啡机', '保险箱', '浴缸', '独立淋浴间', '智能马桶', '空调', '暖气'],
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
    ],
    cancellationPolicy: '入住前2天18:00前可免费取消',
    refundPolicy: '取消后3个工作日内原路返还',
    totalRooms: 20,
    availableRooms: 5,
    occupancyRate: 75.0,
    rating: 4.8,
    reviewCount: 876,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'roomtype-004',
    name: '行政套房',
    nameEn: 'Executive Suite',
    description: '尊享行政套房，独立客厅与卧室，配备高端办公区域，专享行政酒廊服务。房间面积55平方米，适合商务精英和高端旅客。',
    basePrice: 1588,
    weekendPrice: 1888,
    holidayPrice: 2388,
    maxOccupancy: 2,
    area: 55,
    bedType: 'king',
    bedCount: 1,
    floorRange: '19-22层',
    amenities: ['高速WiFi', '65寸智能电视', 'Bose音响', 'Nespresso咖啡机', '独立客厅', '办公区域', '行政酒廊', '免费早餐', '下午茶', '欢乐时光', '浴缸', '独立淋浴间', '智能马桶'],
    facilities: ['高速WiFi', '65寸智能电视', 'Bose音响', 'Nespresso咖啡机', '独立客厅', '办公区域', '行政酒廊', '浴缸', '独立淋浴间', '智能马桶', '空调', '暖气'],
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'
    ],
    cancellationPolicy: '入住前3天18:00前可免费取消',
    refundPolicy: '取消后3个工作日内原路返还',
    totalRooms: 12,
    availableRooms: 3,
    occupancyRate: 75.0,
    rating: 4.9,
    reviewCount: 567,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'roomtype-005',
    name: '家庭套房',
    nameEn: 'Family Suite',
    description: '温馨舒适的家庭套房，双卧室设计，配备儿童游乐区和儿童专用设施。房间面积65平方米，适合家庭出游。',
    basePrice: 1888,
    weekendPrice: 2288,
    holidayPrice: 2888,
    maxOccupancy: 4,
    area: 65,
    bedType: 'family',
    bedCount: 2,
    floorRange: '5-10层',
    amenities: ['高速WiFi', '65寸智能电视', '55寸儿童电视', 'Nespresso咖啡机', '双卧室', '儿童游乐区', '儿童浴盆', '儿童拖鞋', '儿童洗漱用品', '婴儿床', '浴缸', '独立淋浴间', '小厨房'],
    facilities: ['高速WiFi', '65寸智能电视', '55寸儿童电视', 'Nespresso咖啡机', '双卧室', '儿童游乐区', '小厨房', '浴缸', '独立淋浴间', '空调', '暖气'],
    images: [
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
    ],
    cancellationPolicy: '入住前2天18:00前可免费取消',
    refundPolicy: '取消后3个工作日内原路返还',
    totalRooms: 8,
    availableRooms: 2,
    occupancyRate: 75.0,
    rating: 4.7,
    reviewCount: 345,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'roomtype-006',
    name: '总统套房',
    nameEn: 'Presidential Suite',
    description: '酒店顶级总统套房，奢华装修，配备私人管家服务、独立餐厅、书房、健身区。房间面积180平方米，位于酒店顶层，俯瞰城市全景。',
    basePrice: 8888,
    weekendPrice: 10888,
    holidayPrice: 13888,
    maxOccupancy: 4,
    area: 180,
    bedType: 'king',
    bedCount: 1,
    floorRange: '25层',
    amenities: ['高速WiFi', '85寸家庭影院', 'Bose音响系统', 'Nespresso咖啡机', '私人管家24小时服务', '独立餐厅', '书房', '私人健身区', '按摩浴缸', '蒸汽房', '智能马桶', '高端定制洗浴用品', '专属电梯'],
    facilities: ['高速WiFi', '85寸家庭影院', 'Bose音响系统', 'Nespresso咖啡机', '独立餐厅', '书房', '私人健身区', '按摩浴缸', '蒸汽房', '智能马桶', '专属电梯', '空调', '暖气'],
    images: [
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800',
      'https://images.unsplash.com/photo-1631049551834-618527f55233?w=800'
    ],
    cancellationPolicy: '入住前7天可免费取消，否则收取首晚房费',
    refundPolicy: '取消后7个工作日内原路返还',
    totalRooms: 2,
    availableRooms: 1,
    occupancyRate: 50.0,
    rating: 5.0,
    reviewCount: 89,
    createdAt: now,
    updatedAt: now
  }
];

const statuses: RoomStatus[] = ['available', 'occupied', 'maintenance', 'cleaning', 'reserved'];
const views = ['城市景观', '花园景观', '山景', '海景', '中庭景观'];
const orientations = ['南', '东', '西', '北', '东南', '西南'];

const generateRooms = (): Room[] => {
  const rooms: Room[] = [];
  let roomId = 1;

  mockRoomTypes.forEach((roomType) => {
    const floorMatch = roomType.floorRange.match(/(\d+)/);
    const startFloor = floorMatch ? parseInt(floorMatch[1]) : 3;

    for (let i = 0; i < roomType.totalRooms; i++) {
      const floor = startFloor + Math.floor(i / 4);
      const roomNumber = `${floor}${String(i % 100).padStart(2, '0')}`;
      const statusIndex = Math.floor(Math.random() * 5);
      const status = statuses[statusIndex];

      rooms.push({
        id: `room-${String(roomId).padStart(3, '0')}`,
        roomNumber,
        floor,
        building: 'A座',
        roomTypeId: roomType.id,
        status,
        view: views[Math.floor(Math.random() * views.length)],
        orientation: orientations[Math.floor(Math.random() * orientations.length)],
        area: roomType.area,
        hasWindow: true,
        hasBalcony: floor >= 10 && Math.random() > 0.5,
        lastCleanedAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        lastMaintainedAt: new Date(Date.now() - Math.random() * 30 * 86400000).toISOString(),
        nextMaintenanceAt: new Date(Date.now() + Math.random() * 30 * 86400000).toISOString(),
        notes: status === 'maintenance' ? '空调检修中' : undefined,
        facilities: [...roomType.amenities.slice(0, 8)],
        createdAt: now,
        updatedAt: now
      });

      roomId++;
    }
  });

  return rooms;
};

export const mockRooms: Room[] = generateRooms();

export default {
  roomTypes: mockRoomTypes,
  rooms: mockRooms
};
