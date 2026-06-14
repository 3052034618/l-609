## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Vite 构建"]
        C["TailwindCSS 3"]
        D["React Router"]
        E["Recharts 图表库"]
        F["状态管理 (Zustand)"]
    end
    
    subgraph "数据层"
        G["Mock 数据服务"]
        H["LocalStorage 持久化"]
        I["定时器服务"]
    end
    
    subgraph "组件层"
        J["业务组件"]
        K["通用UI组件"]
        L["页面组件"]
    end
    
    subgraph "服务层"
        M["权限服务"]
        N["预订服务"]
        O["定时任务服务"]
        P["通知服务"]
    end
    
    A --> D
    A --> E
    A --> F
    B --> A
    C --> A
    F --> G
    F --> H
    O --> F
    P --> F
    J --> L
    K --> J
    M --> F
    N --> F
```

## 2. 技术描述

- **前端框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5
- **样式方案**: TailwindCSS 3.4
- **路由管理**: React Router 6
- **状态管理**: Zustand 4
- **图表库**: Recharts 2
- **日期处理**: Day.js 1
- **图标库**: Lucide React
- **后端**: 纯前端 Mock 数据，使用 LocalStorage 持久化
- **数据模拟**: Mock.js + 自定义 Mock 服务层

## 3. 路由定义

| 路由路径 | 页面用途 | 权限角色 |
|---------|----------|----------|
| `/login` | 登录页 | 公开 |
| `/dashboard` | 首页数据大屏 | 主管/管理员 |
| `/rooms` | 客房管理 | 所有登录用户 |
| `/rooms/booking` | 客房预订 | 客人/主管/管理员 |
| `/dining` | 餐饮管理 | 服务员/主管/管理员 |
| `/dining/restaurant` | 餐厅预订 | 客人/主管/管理员 |
| `/dining/room-service` | 客房送餐 | 客人/服务员/主管/管理员 |
| `/dining/kitchen` | 厨房订单 | 厨师/主管/管理员 |
| `/meetings` | 会议/宴会厅预约 | 客人/主管/管理员 |
| `/wellness` | 康体设施预订 | 客人/主管/管理员 |
| `/staff` | 员工排班 | 主管/管理员 |
| `/staff/schedule` | 排班管理 | 主管/管理员 |
| `/equipment` | 设备巡检 | 服务员/主管/管理员 |
| `/energy` | 能耗监控 | 主管/管理员 |
| `/orders` | 订单中心 | 客人 |
| `/tasks` | 任务中心 | 服务员 |
| `/admin` | 系统管理 | 管理员 |

## 4. 核心数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ BOOKING : "预订"
    USER ||--o{ ORDER : "下单"
    USER ||--o{ TASK : "分配"
    ROOM ||--o{ BOOKING : "被预订"
    ROOM_TYPE ||--o{ ROOM : "属于"
    DINING_TABLE ||--o{ ORDER : "被预订"
    MENU_ITEM ||--o{ ORDER_ITEM : "被点购"
    MEETING_ROOM ||--o{ BOOKING : "被预约"
    WELLNESS_FACILITY ||--o{ BOOKING : "被预约"
    STAFF ||--o{ SCHEDULE : "有排班"
    EQUIPMENT ||--o{ WORK_ORDER : "有工单"
    ENERGY_METER ||--o{ ENERGY_RECORD : "产生记录"
    
    USER {
        string id PK
        string username
        string role
        string name
        string phone
        string password_hash
    }
    
    ROOM_TYPE {
        string id PK
        string name
        number base_price
        number capacity
        string[] facilities
    }
    
    ROOM {
        string id PK
        string room_number
        string room_type_id FK
        string status
        number floor
    }
    
    BOOKING {
        string id PK
        string user_id FK
        string resource_type
        string resource_id FK
        datetime start_time
        datetime end_time
        string status
        number total_price
        datetime locked_until
    }
    
    ORDER {
        string id PK
        string user_id FK
        string type
        string status
        datetime created_at
        number total_amount
    }
    
    ORDER_ITEM {
        string id PK
        string order_id FK
        string menu_item_id FK
        number quantity
        number unit_price
    }
    
    MENU_ITEM {
        string id PK
        string name
        string category
        number price
        number stock
        number sales_volume
    }
    
    MEETING_ROOM {
        string id PK
        string name
        number capacity
        string[] facilities
        number hourly_rate
    }
    
    WELLNESS_FACILITY {
        string id PK
        string name
        number capacity
        string[] time_slots
    }
    
    STAFF {
        string id PK
        string name
        string[] skills
        string department
    }
    
    SCHEDULE {
        string id PK
        string staff_id FK
        date schedule_date
        string shift_type
        string status
    }
    
    EQUIPMENT {
        string id PK
        string name
        string location
        string status
        datetime last_inspection
    }
    
    WORK_ORDER {
        string id PK
        string equipment_id FK
        string type
        string status
        string assigned_to
        datetime created_at
        datetime escalated_at
    }
    
    ENERGY_METER {
        string id PK
        string name
        string type
        string location
    }
    
    ENERGY_RECORD {
        string id PK
        string meter_id FK
        datetime timestamp
        number value
    }
```

### 4.2 核心业务类型定义

```typescript
// 用户角色类型
type UserRole = 'guest' | 'waiter' | 'supervisor' | 'admin';

interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  phone: string;
}

// 预订状态
type BookingStatus = 'pending' | 'confirmed' | 'locked' | 'cancelled' | 'completed' | 'no_show';

// 房型
interface RoomType {
  id: string;
  name: string;
  basePrice: number;
  capacity: number;
  facilities: string[];
}

interface Room {
  id: string;
  roomNumber: string;
  roomTypeId: string;
  status: 'available' | 'occupied' | 'cleaning' | 'maintenance';
  floor: number;
}

interface Booking {
  id: string;
  userId: string;
  resourceType: 'room' | 'meeting' | 'wellness';
  resourceId: string;
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  totalPrice: number;
  lockedUntil?: Date;
}

// 餐饮
type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  salesVolume: number;
}

interface Order {
  id: string;
  userId: string;
  type: 'restaurant' | 'room_service';
  status: OrderStatus;
  items: OrderItem[];
  createdAt: Date;
  totalAmount: number;
}
```

## 5. 核心服务设计

### 5.1 智能推荐服务

```typescript
// 房型推荐算法
interface RecommendationService {
  // 基于历史入住率和实时空房推荐最优房型
  recommendRoomTypes(
    checkIn: Date,
    checkOut: Date,
    preferences: { guests: number, budget?: number }
  ): Promise<RoomTypeRecommendation[]>;
  
  // 基于销量和库存推荐菜单
  recommendMenuItems(
    category?: string,
    limit?: number
  ): Promise<MenuItem[]>;
  
  // 基于容量和客流推荐康体时段
  recommendWellnessSlots(facilityId: string, date: Date): Promise<TimeSlot[]>;
}
```

### 5.2 定时任务服务

```typescript
TimerService {
  // 30分钟锁定超时检测
  startBookingLockTimer(bookingId: string, duration: number): void;
  
  // 厨房订单超时检测（15分钟升级）
  startKitchenOrderTimer(orderId: string): void;
  
  // 设备工单超时检测（48小时升级）
  startWorkOrderTimer(workOrderId: string): void;
  
  // 调班审批超时检测（24小时自动生效）
  startScheduleApprovalTimer(scheduleId: string): void;
}
```

### 5.3 权限控制服务

```typescript
AuthService {
  login(username: string, password: string, role: UserRole): Promise<User>;
  logout(): void;
  hasPermission(requiredRole: UserRole): boolean;
  getCurrentUser(): User | null;
}
```

## 6. 项目目录结构

```
src/
├── assets/           # 静态资源
├── components/     # 通用组件
│   ├── ui/        # 基础UI组件
│   ├── charts/     # 图表组件
│   └── layout/     # 布局组件
├── pages/          # 页面组件
│   ├── Login/
│   ├── Dashboard/
│   ├── Rooms/
│   ├── Dining/
│   ├── Meetings/
│   ├── Wellness/
│   ├── Staff/
│   ├── Equipment/
│   ├── Energy/
│   ├── Orders/
│   ├── Tasks/
│   └── Admin/
├── store/          # Zustand 状态管理
│   ├── useAuthStore.ts
│   ├── useBookingStore.ts
│   ├── useRoomStore.ts
│   ├── useDiningStore.ts
│   └── useDashboardStore.ts
├── services/       # 业务服务
│   ├── auth.service.ts
│   ├── booking.service.ts
│   ├── recommendation.service.ts
│   ├── timer.service.ts
│   └── notification.service.ts
├── mock/          # Mock 数据
│   ├── data/
│   └── mock.service.ts
├── types/          # TypeScript 类型定义
├── utils/          # 工具函数
├── hooks/          # 自定义 Hooks
├── App.tsx
├── main.tsx
└── index.css
```

## 7. 前端组件设计规范

- **组件命名**: PascalCase，页面组件以页面名命名
- **状态管理**: 按业务模块拆分 Zustand store
- **样式**: TailwindCSS 原子化样式，复杂样式抽离为 CSS 变量
- **类型**: 严格 TypeScript，禁止 any 类型
- **性能**: React.memo 优化列表渲染，useMemo/useCallback 优化重渲染
- **错误处理**: 错误边界 + 统一错误处理
- **Mock 数据**: 集中式 Mock 服务，便于后续对接真实后端
