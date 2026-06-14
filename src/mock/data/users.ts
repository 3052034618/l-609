import type { User, UserRole } from '../../types';

const now = new Date().toISOString();

const generateUser = (
  id: string,
  role: UserRole,
  firstName: string,
  lastName: string,
  username: string,
  email: string,
  phone: string,
  gender: 'male' | 'female' | 'other' = 'male',
  memberLevel?: 'standard' | 'silver' | 'gold' | 'platinum'
): User => ({
  id,
  username,
  email,
  phone,
  role,
  firstName,
  lastName,
  name: `${firstName}${lastName}`,
  gender,
  birthDate: '1990-01-15',
  address: '北京市朝阳区建国路88号',
  idCard: '110101199001150000',
  loyaltyPoints: role === 'guest' ? Math.floor(Math.random() * 10000) : 0,
  memberLevel,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`,
  preferences: {
    smoking: false,
    floor: 10,
    view: 'city',
    bedType: 'king'
  },
  createdAt: now,
  updatedAt: now
});

export const mockUsers: User[] = [
  generateUser('user-001', 'admin', '张', '伟', 'admin', 'admin@hotel.com', '13800138001', 'male'),
  generateUser('user-002', 'supervisor', '李', '娜', 'supervisor', 'supervisor@hotel.com', '13800138002', 'female'),
  generateUser('user-003', 'waiter', '王', '强', 'waiter1', 'waiter1@hotel.com', '13800138003', 'male'),
  generateUser('user-004', 'waiter', '刘', '芳', 'waiter2', 'waiter2@hotel.com', '13800138004', 'female'),
  generateUser('user-005', 'waiter', '陈', '明', 'waiter3', 'waiter3@hotel.com', '13800138005', 'male'),
  generateUser('user-006', 'guest', '赵', '磊', 'guest1', 'guest1@example.com', '13900139001', 'male', 'platinum'),
  generateUser('user-007', 'guest', '孙', '丽', 'guest2', 'guest2@example.com', '13900139002', 'female', 'gold'),
  generateUser('user-008', 'guest', '周', '杰', 'guest3', 'guest3@example.com', '13900139003', 'male', 'silver'),
  generateUser('user-009', 'guest', '吴', '敏', 'guest4', 'guest4@example.com', '13900139004', 'female', 'standard'),
  generateUser('user-010', 'guest', '郑', '浩', 'guest5', 'guest5@example.com', '13900139005', 'male', 'gold'),
  generateUser('user-011', 'guest', '王', '秀英', 'guest6', 'guest6@example.com', '13900139006', 'female', 'platinum'),
  generateUser('user-012', 'guest', '李', '建国', 'guest7', 'guest7@example.com', '13900139007', 'male', 'silver'),
  generateUser('user-013', 'guest', '张', '美玲', 'guest8', 'guest8@example.com', '13900139008', 'female', 'gold'),
  generateUser('user-014', 'guest', '刘', '文华', 'guest9', 'guest9@example.com', '13900139009', 'male', 'standard'),
  generateUser('user-015', 'guest', '陈', '淑芬', 'guest10', 'guest10@example.com', '13900139010', 'female', 'platinum')
];

export const mockAdmins = mockUsers.filter(u => u.role === 'admin');
export const mockSupervisors = mockUsers.filter(u => u.role === 'supervisor');
export const mockWaiters = mockUsers.filter(u => u.role === 'waiter');
export const mockGuests = mockUsers.filter(u => u.role === 'guest');

export default mockUsers;
