import type { Staff, Schedule } from '../../types';

const now = new Date();

const staffData = [
  { firstName: '张', lastName: '伟', dept: '前厅部', position: '前台主管', level: 'supervisor', salary: 12000, skills: ['酒店管理', '客户服务', '英语流利'] },
  { firstName: '李', lastName: '娜', dept: '前厅部', position: '前台接待', level: 'senior', salary: 8000, skills: ['客户服务', '英语良好', '酒店管理系统'] },
  { firstName: '王', lastName: '强', dept: '客房部', position: '客房经理', level: 'manager', salary: 15000, skills: ['客房管理', '人员培训', '质量控制'] },
  { firstName: '刘', lastName: '芳', dept: '客房部', position: '楼层主管', level: 'supervisor', salary: 9000, skills: ['客房清洁', '团队管理', '检查验收'] },
  { firstName: '陈', lastName: '明', dept: '餐饮部', position: '餐厅经理', level: 'manager', salary: 14000, skills: ['餐饮管理', '成本控制', '客户服务'] },
  { firstName: '杨', lastName: '丽', dept: '餐饮部', position: '中餐厅主管', level: 'supervisor', salary: 10000, skills: ['中餐服务', '酒水知识', '团队管理'] },
  { firstName: '黄', lastName: '涛', dept: '餐饮部', position: '西餐主厨', level: 'senior', salary: 18000, skills: ['西餐烹饪', '食品卫生', '成本控制'] },
  { firstName: '周', lastName: '杰', dept: '工程部', position: '工程总监', level: 'director', salary: 25000, skills: ['设备维护', '工程管理', '节能降耗'] },
  { firstName: '吴', lastName: '敏', dept: '工程部', position: '电工', level: 'senior', salary: 10000, skills: ['电气维修', '安全规范', '应急处理'] },
  { firstName: '郑', lastName: '浩', dept: '康乐部', position: '健身教练', level: 'junior', salary: 8000, skills: ['健身指导', '运动康复', '营养学'] },
  { firstName: '孙', lastName: '丽', dept: '康乐部', position: 'SPA技师', level: 'senior', salary: 9000, skills: ['按摩理疗', '美容护肤', '客户服务'] },
  { firstName: '马', lastName: '军', dept: '安保部', position: '安保主管', level: 'supervisor', salary: 9000, skills: ['安全管理', '消防知识', '应急处理'] },
  { firstName: '林', lastName: '芳', dept: '人力资源部', position: 'HR经理', level: 'manager', salary: 18000, skills: ['招聘培训', '薪酬绩效', '员工关系'] },
  { firstName: '赵', lastName: '磊', dept: '财务部', position: '财务总监', level: 'director', salary: 30000, skills: ['财务管理', '成本控制', '税务筹划'] },
  { firstName: '钱', lastName: '明', dept: '销售部', position: '销售总监', level: 'director', salary: 28000, skills: ['市场营销', '客户开发', '商务谈判'] }
];

const generateIdCard = () => {
  const year = 1980 + Math.floor(Math.random() * 20);
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `110101${year}${month}${day}${random}`;
};

const generatePhone = () => {
  const prefix = ['138', '139', '150', '151', '188', '189'];
  return prefix[Math.floor(Math.random() * prefix.length)] + 
         String(Math.floor(Math.random() * 100000000)).padStart(8, '0');
};

export const mockStaff: Staff[] = staffData.map((s, index) => {
  const gender: 'male' | 'female' = s.firstName === '张' || s.firstName === '王' || s.firstName === '陈' || 
                                     s.firstName === '黄' || s.firstName === '周' || s.firstName === '郑' ||
                                     s.firstName === '马' || s.firstName === '赵' || s.firstName === '钱' ? 'male' : 'female';
  const birthYear = 1980 + index;
  
  return {
    id: `staff-${String(index + 1).padStart(3, '0')}`,
    employeeId: `EMP${String(index + 1).padStart(4, '0')}`,
    userId: index < 5 ? `user-00${index + 1}` : undefined,
    firstName: s.firstName,
    lastName: s.lastName,
    gender,
    birthDate: `${birthYear}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    phone: generatePhone(),
    email: `${s.firstName.toLowerCase()}${s.lastName.toLowerCase()}@hotel.com`,
    department: s.dept,
    position: s.position,
    positionLevel: s.level as any,
    hireDate: `20${String(Math.floor(Math.random() * 10) + 10).padStart(2, '0')}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    salary: s.salary,
    workStatus: 'active',
    skills: s.skills,
    certifications: index % 3 === 0 ? [
      {
        name: ['酒店管理师资格证', '食品安全管理员证', '消防设施操作员证'][Math.floor(Math.random() * 3)],
        issuer: '国家人力资源和社会保障部',
        issuedAt: `20${String(Math.floor(Math.random() * 5) + 18).padStart(2, '0')}-01-15`,
        expiresAt: `20${String(Math.floor(Math.random() * 5) + 25).padStart(2, '0')}-01-15`
      }
    ] : undefined,
    emergencyContact: {
      name: ['配偶', '父母', '子女'][Math.floor(Math.random() * 3)],
      relationship: ['配偶', '父亲', '母亲'][Math.floor(Math.random() * 3)],
      phone: generatePhone()
    },
    address: '北京市朝阳区',
    idCard: generateIdCard(),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=staff${index}`,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
});

const shifts = [
  { type: 'morning', start: '07:00', end: '15:00', workHours: 8, breakStart: '11:00', breakEnd: '12:00' },
  { type: 'afternoon', start: '14:00', end: '22:00', workHours: 8, breakStart: '18:00', breakEnd: '19:00' },
  { type: 'night', start: '22:00', end: '07:00', workHours: 8, breakStart: '02:00', breakEnd: '03:00' },
  { type: 'double', start: '08:00', end: '20:00', workHours: 10, breakStart: '12:00', breakEnd: '14:00' },
  { type: 'off', start: '00:00', end: '00:00', workHours: 0 }
];

const generateSchedules = (): Schedule[] => {
  const schedules: Schedule[] = [];
  const today = new Date();
  
  for (let dayOffset = -7; dayOffset < 7; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);
    const dateStr = date.toISOString().split('T')[0];
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    
    mockStaff.forEach((staff, staffIndex) => {
      if (Math.random() < 0.1) return;
      
      const shiftIndex = isWeekend ? 
        Math.floor(Math.random() * 4) : 
        Math.floor(Math.random() * 5);
      const shift = shifts[shiftIndex];
      const isLeave = shiftIndex === 4 && Math.random() > 0.5;
      
      if (shift.type === 'off' && !isLeave) return;
      
      const schedule: Schedule = {
        id: `schedule-${dayOffset + 7}-${staffIndex}`,
        staffId: staff.id,
        staffName: `${staff.lastName}${staff.firstName}`,
        department: staff.department,
        position: staff.position,
        date: dateStr,
        shiftType: shift.type as any,
        startTime: shift.start,
        endTime: shift.end,
        breakStartTime: shift.breakStart,
        breakEndTime: shift.breakEnd,
        actualStartTime: dayOffset < 0 ? shift.start : undefined,
        actualEndTime: dayOffset < 0 ? shift.end : undefined,
        workHours: shift.workHours,
        overtimeHours: Math.random() > 0.8 ? Math.floor(Math.random() * 3) : undefined,
        isLeave,
        leaveType: isLeave ? ['annual', 'sick', 'personal'][Math.floor(Math.random() * 3)] as any : undefined,
        leaveReason: isLeave ? ['个人事务', '身体不适', '年假休息'][Math.floor(Math.random() * 3)] : undefined,
        notes: Math.random() > 0.9 ? '需要参加培训' : undefined,
        createdAt: new Date(date.getTime() - 7 * 86400000).toISOString(),
        updatedAt: now.toISOString()
      };
      
      schedules.push(schedule);
    });
  }
  
  return schedules;
};

export const mockSchedules: Schedule[] = generateSchedules();

export const getStaffOnDuty = () => {
  const today = now.toISOString().split('T')[0];
  const currentHour = now.getHours();
  
  const getShiftType = () => {
    if (currentHour >= 7 && currentHour < 15) return 'morning';
    if (currentHour >= 14 && currentHour < 22) return 'afternoon';
    return 'night';
  };
  
  const shiftType = getShiftType();
  
  return mockSchedules.filter(
    s => s.date === today && s.shiftType === shiftType && !s.isLeave
  );
};

export const getActiveStaff = () => mockStaff.filter(s => s.workStatus === 'active');

export default {
  staff: mockStaff,
  schedules: mockSchedules
};
