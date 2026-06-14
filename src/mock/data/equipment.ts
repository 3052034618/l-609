import type { EquipmentCategory, Equipment, WorkOrder, WorkOrderStatus } from '../../types';
import { mockStaff } from './staff';

const now = new Date();

export const mockEquipmentCategories: EquipmentCategory[] = [
  { id: 'equip-cat-001', name: '空调系统', description: '中央空调、分体空调、新风系统', maintenanceIntervalDays: 90 },
  { id: 'equip-cat-002', name: '电梯设备', description: '客梯、货梯、扶梯', maintenanceIntervalDays: 30 },
  { id: 'equip-cat-003', name: '厨房设备', description: '炉灶、冰箱、烤箱、洗碗机', maintenanceIntervalDays: 60 },
  { id: 'equip-cat-004', name: '洗衣设备', description: '洗衣机、烘干机、熨烫设备', maintenanceIntervalDays: 90 },
  { id: 'equip-cat-005', name: '消防设备', description: '火灾报警、喷淋系统、灭火器', maintenanceIntervalDays: 30 },
  { id: 'equip-cat-006', name: '电气设备', description: '配电柜、发电机、照明系统', maintenanceIntervalDays: 180 },
  { id: 'equip-cat-007', name: '健身器材', description: '跑步机、力量器械、瑜伽设备', maintenanceIntervalDays: 120 },
  { id: 'equip-cat-008', name: '会议设备', description: '投影仪、音响系统、视频会议', maintenanceIntervalDays: 90 }
];

const equipmentData = [
  { categoryId: 'equip-cat-001', name: '中央空调机组', brand: '大金', model: 'VRV X7', price: 250000, location: 'A座楼顶' },
  { categoryId: 'equip-cat-001', name: '客房空调', brand: '日立', model: 'RAS-35VNQ', price: 5000, location: '各楼层' },
  { categoryId: 'equip-cat-002', name: '客梯1号', brand: '三菱', model: 'MAXIEZ', price: 800000, location: 'A座' },
  { categoryId: 'equip-cat-002', name: '客梯2号', brand: '三菱', model: 'MAXIEZ', price: 800000, location: 'A座' },
  { categoryId: 'equip-cat-002', name: '货梯', brand: '日立', model: 'HGP', price: 600000, location: 'B座' },
  { categoryId: 'equip-cat-003', name: '商用燃气炉', brand: '美的', model: 'JZT-CW', price: 15000, location: '中餐厅厨房' },
  { categoryId: 'equip-cat-003', name: '四门冰箱', brand: '海尔', model: 'SL-1020C', price: 12000, location: '西餐厨房' },
  { categoryId: 'equip-cat-003', name: '商用烤箱', brand: '新麦', model: 'SM-802', price: 28000, location: '饼房' },
  { categoryId: 'equip-cat-004', name: '工业洗衣机', brand: '海狮', model: 'XGQ-100F', price: 180000, location: '洗衣房' },
  { categoryId: 'equip-cat-004', name: '烘干机', brand: '海狮', model: 'SWA-80', price: 120000, location: '洗衣房' },
  { categoryId: 'equip-cat-005', name: '火灾报警主机', brand: '海湾', model: 'GST5000', price: 250000, location: '消防控制室' },
  { categoryId: 'equip-cat-005', name: '消防喷淋泵', brand: '南方泵业', model: 'XBD10/20', price: 85000, location: '地下室' },
  { categoryId: 'equip-cat-006', name: '高压配电柜', brand: '正泰', model: 'KYN28-12', price: 150000, location: '配电室' },
  { categoryId: 'equip-cat-006', name: '柴油发电机', brand: '康明斯', model: 'KTA38-G2', price: 850000, location: '发电机房' },
  { categoryId: 'equip-cat-007', name: '跑步机', brand: '泰诺健', model: 'RUN NOW 700', price: 35000, location: '健身中心' },
  { categoryId: 'equip-cat-007', name: '动感单车', brand: '必确', model: 'SBK 885', price: 18000, location: '健身中心' },
  { categoryId: 'equip-cat-008', name: '高清投影仪', brand: '爱普生', model: 'CB-L1505UH', price: 120000, location: '牡丹厅' },
  { categoryId: 'equip-cat-008', name: '专业音响系统', brand: 'JBL', model: 'VRX900', price: 180000, location: '紫荆厅' }
];

const generateSerialNumber = () => {
  return 'SN' + Math.random().toString(36).substring(2, 10).toUpperCase();
};

export const mockEquipment: Equipment[] = equipmentData.map((e, index) => {
  const purchaseDate = new Date(now.getTime() - Math.random() * 3 * 365 * 86400000);
  const maintenanceCount = Math.floor(Math.random() * 10) + 1;
  const ageDays = Math.floor((now.getTime() - purchaseDate.getTime()) / 86400000);
  const depreciationRate = 0.0005;
  const currentValue = Math.floor(e.price * (1 - depreciationRate * ageDays));
  
  const statuses: Equipment['status'][] = ['normal', 'normal', 'normal', 'warning', 'fault', 'maintenance'];
  
  return {
    id: `equipment-${String(index + 1).padStart(3, '0')}`,
    equipmentCode: `EQ${String(index + 1).padStart(4, '0')}`,
    name: e.name,
    categoryId: e.categoryId,
    brand: e.brand,
    model: e.model,
    serialNumber: generateSerialNumber(),
    purchaseDate: purchaseDate.toISOString().split('T')[0],
    purchasePrice: e.price,
    currentValue: currentValue > 0 ? currentValue : Math.floor(e.price * 0.2),
    location: e.location,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    lastMaintenanceDate: new Date(now.getTime() - Math.random() * 90 * 86400000).toISOString().split('T')[0],
    nextMaintenanceDate: new Date(now.getTime() + Math.random() * 30 * 86400000).toISOString().split('T')[0],
    maintenanceCount,
    totalMaintenanceCost: maintenanceCount * Math.floor(Math.random() * 500 + 200),
    warrantyExpiryDate: new Date(purchaseDate.getTime() + 365 * 24 * 3600000).toISOString().split('T')[0],
    supplier: ['北京XX设备有限公司', '上海YY科技发展有限公司', '广州ZZ商贸有限公司'][Math.floor(Math.random() * 3)],
    supplierContact: generatePhone(),
    specifications: {
      '功率': `${Math.floor(Math.random() * 10 + 1)}kW`,
      '电压': '380V',
      '重量': `${Math.floor(Math.random() * 500 + 50)}kg`
    },
    notes: index % 5 === 0 ? '运行良好，定期维护' : undefined,
    assignedToStaffId: mockStaff[Math.floor(Math.random() * mockStaff.length)].id,
    createdAt: purchaseDate.toISOString(),
    updatedAt: now.toISOString()
  };
});

function generatePhone(): string {
  const prefix = ['138', '139', '150', '151', '188', '189'];
  return prefix[Math.floor(Math.random() * prefix.length)] + 
         String(Math.floor(Math.random() * 100000000)).padStart(8, '0');
}

const generateWorkOrderNumber = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `WO${year}${month}${day}${random}`;
};

const generateWorkOrders = (): WorkOrder[] => {
  const workOrders: WorkOrder[] = [];
  const types: WorkOrder['type'][] = ['maintenance', 'repair', 'inspection', 'installation', 'cleaning'];
  const priorities: WorkOrder['priority'][] = ['low', 'medium', 'high', 'urgent'];
  const statuses: WorkOrderStatus[] = ['open', 'assigned', 'in-progress', 'completed', 'cancelled'];
  const reporters = ['前台', '客房部', '餐饮部', '工程部', '安保部', '客人'];

  for (let i = 0; i < 40; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(now.getTime() - daysAgo * 86400000);
    const equipment = mockEquipment[Math.floor(Math.random() * mockEquipment.length)];
    const staff = mockStaff[Math.floor(Math.random() * mockStaff.length)];
    const statusIndex = daysAgo < 2 ? Math.floor(Math.random() * 3) : 
                        daysAgo < 7 ? Math.floor(Math.random() * 4) : 3;
    const status = statuses[statusIndex];
    const type = types[Math.floor(Math.random() * types.length)];
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    
    const laborHours = status === 'completed' ? Math.floor(Math.random() * 8) + 1 : undefined;
    const laborCost = laborHours ? laborHours * 150 : undefined;
    
    const parts = status === 'completed' && Math.random() > 0.5 ? [
      {
        id: `part-${i}-1`,
        description: ['空调滤芯', '密封圈', '润滑油', '电路板', '保险丝'][Math.floor(Math.random() * 5)],
        quantity: Math.floor(Math.random() * 3) + 1,
        unitPrice: Math.floor(Math.random() * 500) + 50,
        subtotal: 0
      }
    ].map(p => ({ ...p, subtotal: p.quantity * p.unitPrice })) : undefined;
    
    const materials = status === 'completed' && Math.random() > 0.7 ? [
      {
        id: `material-${i}-1`,
        description: ['清洁剂', '油漆', '螺丝', '胶带', '扎带'][Math.floor(Math.random() * 5)],
        quantity: Math.floor(Math.random() * 5) + 1,
        unitPrice: Math.floor(Math.random() * 100) + 20,
        subtotal: 0
      }
    ].map(m => ({ ...m, subtotal: m.quantity * m.unitPrice })) : undefined;
    
    const partsTotal = parts ? parts.reduce((sum, p) => sum + p.subtotal, 0) : 0;
    const materialsTotal = materials ? materials.reduce((sum, m) => sum + m.subtotal, 0) : 0;
    const totalCost = (laborCost || 0) + partsTotal + materialsTotal;

    workOrders.push({
      id: `workorder-${String(i + 1).padStart(4, '0')}`,
      workOrderNumber: generateWorkOrderNumber(createdAt),
      type,
      priority,
      status,
      equipmentId: equipment.id,
      equipmentName: equipment.name,
      location: equipment.location,
      reportedBy: reporters[Math.floor(Math.random() * reporters.length)],
      reportedAt: createdAt.toISOString(),
      reporterPhone: generatePhone(),
      description: [
        `${equipment.name}运行异常，需要检查`,
        `${equipment.name}发出异常声响`,
        `${equipment.name}无法正常启动`,
        `定期维护${equipment.name}`,
        `${equipment.name}需要清洁保养`
      ][Math.floor(Math.random() * 5)],
      images: Math.random() > 0.7 ? ['https://example.com/image.jpg'] : undefined,
      assignedToStaffId: status !== 'open' ? staff.id : undefined,
      assignedToStaffName: status !== 'open' ? `${staff.lastName}${staff.firstName}` : undefined,
      assignedAt: status !== 'open' ? new Date(createdAt.getTime() + 3600000).toISOString() : undefined,
      startedAt: status === 'in-progress' || status === 'completed' ? new Date(createdAt.getTime() + 7200000).toISOString() : undefined,
      completedAt: status === 'completed' ? new Date(createdAt.getTime() + (laborHours || 4) * 3600000).toISOString() : undefined,
      estimatedCompletionTime: new Date(createdAt.getTime() + 4 * 3600000).toISOString(),
      actualCompletionTime: status === 'completed' ? new Date(createdAt.getTime() + (laborHours || 4) * 3600000).toISOString() : undefined,
      laborHours,
      laborCost,
      parts,
      materials,
      totalCost,
      resolution: status === 'completed' ? '已完成维修，设备恢复正常运行' : undefined,
      qualityCheck: status === 'completed' && Math.random() > 0.5 ? {
        checkedBy: mockStaff[Math.floor(Math.random() * mockStaff.length)].id,
        checkedAt: new Date(createdAt.getTime() + (laborHours || 4) * 3600000 + 1800000).toISOString(),
        result: 'pass',
        notes: '维修质量良好'
      } : undefined,
      feedback: status === 'completed' && Math.random() > 0.6 ? '维修及时，服务态度好' : undefined,
      rating: status === 'completed' ? Math.floor(Math.random() * 2) + 4 : undefined,
      createdAt: createdAt.toISOString(),
      updatedAt: now.toISOString()
    });
  }

  return workOrders;
};

export const mockWorkOrders: WorkOrder[] = generateWorkOrders();

export const getPendingWorkOrders = () => mockWorkOrders.filter(
  w => w.status === 'open' || w.status === 'assigned' || w.status === 'in-progress'
);

export const getUrgentWorkOrders = () => mockWorkOrders.filter(
  w => w.priority === 'urgent' && w.status !== 'completed'
);

export default {
  categories: mockEquipmentCategories,
  equipment: mockEquipment,
  workOrders: mockWorkOrders
};
