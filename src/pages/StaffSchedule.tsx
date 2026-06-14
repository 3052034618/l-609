import { useState, useEffect } from 'react';
import {
  Calendar,
  Users,
  Clock,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  UserCog,
  Sun,
  Sunset,
  Moon,
  Coffee,
  AlertCircle,
  Award,
  FileText,
  Handshake,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { StatCard } from '@/components/ui/StatCard';
import { useBookingStore } from '@/store/useBookingStore';
import { mockService } from '@/mock/mock.service';
import { cn } from '@/lib/utils';
import type { Staff, Schedule, ScheduleChangeRequest } from '@/types';

const shiftConfig = {
  morning: { label: '早班', icon: Sun, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800', hours: '07:00-15:00' },
  afternoon: { label: '中班', icon: Sunset, color: 'text-sky-500 bg-sky-50 dark:bg-sky-900/30 border-sky-200 dark:border-sky-800', hours: '14:00-22:00' },
  night: { label: '晚班', icon: Moon, color: 'text-violet-500 bg-violet-50 dark:bg-violet-900/30 border-violet-200 dark:border-violet-800', hours: '22:00-07:00' },
  double: { label: '连班', icon: Coffee, color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800', hours: '08:00-20:00' },
  off: { label: '休息', icon: Clock, color: 'text-primary-400 bg-primary-50 dark:bg-primary-800/30 border-primary-200 dark:border-primary-700', hours: '-' },
};

const skillLabels: Record<string, { label: string; color: string }> = {
  '酒店管理': { label: '管理', color: 'bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300' },
  '客户服务': { label: '客服', color: 'bg-sky-100 text-sky-700 dark:bg-sky-800 dark:text-sky-300' },
  '英语流利': { label: '英语', color: 'bg-violet-100 text-violet-700 dark:bg-violet-800 dark:text-violet-300' },
  '英语良好': { label: '英语', color: 'bg-violet-100 text-violet-700 dark:bg-violet-800 dark:text-violet-300' },
  '客房管理': { label: '客房', color: 'bg-amber-100 text-amber-700 dark:bg-amber-800 dark:text-amber-300' },
  '人员培训': { label: '培训', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-800 dark:text-emerald-300' },
  '质量控制': { label: '质控', color: 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-300' },
  '餐饮管理': { label: '餐饮', color: 'bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-300' },
  '成本控制': { label: '成本', color: 'bg-teal-100 text-teal-700 dark:bg-teal-800 dark:text-teal-300' },
  '设备维护': { label: '维护', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  '工程管理': { label: '工程', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-800 dark:text-cyan-300' },
  '节能降耗': { label: '节能', color: 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-300' },
  '前台': { label: '前台', color: 'bg-sky-100 text-sky-700 dark:bg-sky-800 dark:text-sky-300' },
  '餐饮': { label: '餐饮', color: 'bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-300' },
  '客房': { label: '客房', color: 'bg-amber-100 text-amber-700 dark:bg-amber-800 dark:text-amber-300' },
  '工程': { label: '工程', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-800 dark:text-cyan-300' },
};

const weekDays = [
  { key: 'monday', label: '周一' },
  { key: 'tuesday', label: '周二' },
  { key: 'wednesday', label: '周三' },
  { key: 'thursday', label: '周四' },
  { key: 'friday', label: '周五' },
  { key: 'saturday', label: '周六' },
  { key: 'sunday', label: '周日' },
];

export default function StaffSchedule() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [requests, setRequests] = useState<ScheduleChangeRequest[]>([]);
  const [currentWeekStart, setCurrentWeekStart] = useState<Dayjs>(dayjs().startOf('week').add(1, 'day'));
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [showRequestDetail, setShowRequestDetail] = useState<ScheduleChangeRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRequestsTab, setShowRequestsTab] = useState(false);

  const fetchScheduleRequests = useBookingStore(state => state.fetchScheduleRequests);
  const updateScheduleRequestStatus = useBookingStore(state => state.updateScheduleRequestStatus);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const staffResult = mockService.getStaff(undefined, 1, 100);
    setStaffList(staffResult.items);
    const allSchedules: Schedule[] = [];
    for (let i = 0; i < 7; i++) {
      const date = currentWeekStart.add(i, 'day').format('YYYY-MM-DD');
      const daySchedules = mockService.getSchedules(undefined, date);
      allSchedules.push(...daySchedules);
    }
    setSchedules(allSchedules);
    const requestsResult = await mockService.getScheduleRequests();
    const autoApproved = requestsResult.map(r => {
      if (r.status === 'pending') {
        const createdAt = new Date(r.createdAt);
        if (Date.now() - createdAt.getTime() >= 24 * 60 * 60 * 1000) {
          return { ...r, status: 'approved' as const };
        }
      }
      return r;
    });
    setRequests(autoApproved);
    await fetchScheduleRequests();
  };

  const departments = [...new Set(staffList.map(s => s.department))];

  const filteredStaff = departmentFilter
    ? staffList.filter(s => s.department === departmentFilter)
    : staffList;

  const getWeekDates = () => {
    return weekDays.map((_, i) => currentWeekStart.add(i, 'day'));
  };

  const getStaffSchedule = (staffId: string, date: Dayjs): Schedule | undefined => {
    const dateStr = date.format('YYYY-MM-DD');
    return schedules.find(s => s.staffId === staffId && s.date === dateStr);
  };

  const getSkillBadge = (skill: string) => {
    const config = skillLabels[skill] || { label: skill, color: 'bg-primary-100 text-primary-700' };
    return config;
  };

  const handleApproveRequest = async (request: ScheduleChangeRequest) => {
    setIsProcessing(true);
    try {
      await updateScheduleRequestStatus(request.id, 'approved', 'staff-001');
      setRequests(prev => prev.map(r => r.id === request.id ? { ...r, status: 'approved' as const } : r));
      setShowRequestDetail(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectRequest = async (request: ScheduleChangeRequest) => {
    setIsProcessing(true);
    try {
      await updateScheduleRequestStatus(request.id, 'rejected', 'staff-001');
      setRequests(prev => prev.map(r => r.id === request.id ? { ...r, status: 'rejected' as const } : r));
      setShowRequestDetail(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const weekDates = getWeekDates();

  const stats = {
    totalStaff: staffList.length,
    onDutyToday: schedules.filter(s => s.date === dayjs().format('YYYY-MM-DD') && s.shiftType !== 'off' && !s.isLeave).length,
    onLeaveToday: schedules.filter(s => s.date === dayjs().format('YYYY-MM-DD') && s.isLeave).length,
    pendingRequests: pendingRequests.length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display">
            员工排班管理
          </h1>
          <p className="text-primary-500 dark:text-primary-400 mt-1">
            查看员工排班，处理调班申请
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={!showRequestsTab ? 'primary' : 'outline'}
            onClick={() => setShowRequestsTab(false)}
            leftIcon={<Calendar className="w-4 h-4" />}
          >
            排班表
          </Button>
          <Button
            variant={showRequestsTab ? 'primary' : 'outline'}
            onClick={() => setShowRequestsTab(true)}
            leftIcon={<FileText className="w-4 h-4" />}
          >
            调班申请
            {pendingRequests.length > 0 && (
              <Badge variant="danger" size="sm" className="ml-1">
                {pendingRequests.length}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {!showRequestsTab ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="员工总数"
              value={stats.totalStaff}
              suffix="人"
              icon={<Users className="w-6 h-6" />}
              color="primary"
            />
            <StatCard
              title="今日在岗"
              value={stats.onDutyToday}
              suffix="人"
              icon={<Sun className="w-6 h-6" />}
              color="success"
            />
            <StatCard
              title="今日请假"
              value={stats.onLeaveToday}
              suffix="人"
              icon={<Coffee className="w-6 h-6" />}
              color="warning"
            />
            <StatCard
              title="待审批申请"
              value={stats.pendingRequests}
              suffix="条"
              icon={<Handshake className="w-6 h-6" />}
              color="secondary"
              trend={pendingRequests.length > 0 ? 'up' : 'neutral'}
              trendValue={pendingRequests.length > 0 ? '待处理' : '无积压'}
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <CardTitle>周视图排班表</CardTitle>
                  <CardDescription>
                    {currentWeekStart.format('YYYY年MM月DD日')} - {currentWeekStart.add(6, 'day').format('MM月DD日')}
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Select
                    placeholder="部门筛选"
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    options={departments.map(d => ({ value: d, label: d }))}
                    wrapperClassName="sm:w-48"
                    clearable
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setCurrentWeekStart(prev => prev.subtract(1, 'week'));
                        setTimeout(loadData, 0);
                      }}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCurrentWeekStart(dayjs().startOf('week').add(1, 'day'));
                        setTimeout(loadData, 0);
                      }}
                    >
                      本周
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setCurrentWeekStart(prev => prev.add(1, 'week'));
                        setTimeout(loadData, 0);
                      }}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-primary-200 dark:border-primary-700">
                      <th className="sticky left-0 z-10 bg-white dark:bg-primary-900 p-3 text-left min-w-[200px]">
                        <span className="font-semibold text-primary-900 dark:text-white">员工</span>
                      </th>
                      {weekDays.map((day, idx) => {
                        const date = weekDates[idx];
                        const isToday = date.isSame(dayjs(), 'day');
                        const isWeekend = idx >= 5;
                        return (
                          <th
                            key={day.key}
                            className={cn(
                              'p-3 text-center min-w-[120px]',
                              isToday && 'bg-gold-50 dark:bg-gold-900/20',
                              isWeekend && 'bg-primary-50 dark:bg-primary-800/30'
                            )}
                          >
                            <div className={cn(
                              'font-semibold',
                              isToday ? 'text-gold-700 dark:text-gold-400' :
                              isWeekend ? 'text-primary-600 dark:text-primary-300' :
                              'text-primary-900 dark:text-white'
                            )}>
                              {day.label}
                            </div>
                            <div className={cn(
                              'text-xs mt-1',
                              isToday ? 'text-gold-600 dark:text-gold-400 font-bold' : 'text-primary-500'
                            )}>
                              {date.format('MM/DD')}
                              {isToday && ' (今天)'}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStaff.map((staff, staffIdx) => (
                      <tr
                        key={staff.id}
                        className={cn(
                          'border-b border-primary-100 dark:border-primary-800 hover:bg-primary-50/50 dark:hover:bg-primary-800/20 transition-colors',
                          staffIdx % 2 === 0 && 'bg-white/50 dark:bg-primary-900/50'
                        )}
                      >
                        <td className="sticky left-0 z-10 bg-white dark:bg-primary-900 p-3">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img
                                src={staff.avatar}
                                alt={staff.lastName + staff.firstName}
                                className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-primary-900 bg-emerald-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-primary-900 dark:text-white truncate">
                                  {staff.lastName}{staff.firstName}
                                </span>
                              </div>
                              <div className="text-xs text-primary-500 mt-0.5 flex items-center gap-1">
                                <UserCog className="w-3 h-3" />
                                <span>{staff.position}</span>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {staff.skills.slice(0, 3).map(skill => {
                                  const badge = getSkillBadge(skill);
                                  return (
                                    <span
                                      key={skill}
                                      className={cn(
                                        'px-1.5 py-0.5 text-[10px] rounded font-medium',
                                        badge.color
                                      )}
                                      title={skill}
                                    >
                                      {badge.label}
                                    </span>
                                  );
                                })}
                                {staff.skills.length > 3 && (
                                  <span className="px-1.5 py-0.5 text-[10px] rounded font-medium bg-primary-100 text-primary-600 dark:bg-primary-800 dark:text-primary-300">
                                    +{staff.skills.length - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        {weekDays.map((_, dayIdx) => {
                          const date = weekDates[dayIdx];
                          const schedule = getStaffSchedule(staff.id, date);
                          const shift = schedule ? shiftConfig[schedule.shiftType] : shiftConfig.off;
                          const ShiftIcon = shift.icon;
                          const isWeekend = dayIdx >= 5;
                          const isToday = date.isSame(dayjs(), 'day');
                          return (
                            <td
                              key={dayIdx}
                              className={cn(
                                'p-2 text-center',
                                isToday && 'bg-gold-50/50 dark:bg-gold-900/10',
                                isWeekend && !isToday && 'bg-primary-50/30 dark:bg-primary-800/10'
                              )}
                            >
                              {schedule ? (
                                <div
                                  className={cn(
                                    'rounded-lg p-2 border transition-all hover:shadow-sm',
                                    shift.color,
                                    schedule.isLeave && 'opacity-70',
                                    schedule.shiftType === 'off' && 'border-dashed'
                                  )}
                                >
                                  <div className="flex items-center justify-center gap-1.5 mb-0.5">
                                    <ShiftIcon className="w-3.5 h-3.5" />
                                    <span className="text-xs font-semibold">{shift.label}</span>
                                  </div>
                                  {schedule.shiftType !== 'off' && (
                                    <div className="text-[10px] opacity-75">{shift.hours}</div>
                                  )}
                                  {schedule.isLeave && (
                                    <Badge variant="warning" size="sm" className="mt-1">
                                      {schedule.leaveType === 'annual' ? '年假' :
                                       schedule.leaveType === 'sick' ? '病假' :
                                       schedule.leaveType === 'personal' ? '事假' : '休假'}
                                    </Badge>
                                  )}
                                  {schedule.overtimeHours && schedule.overtimeHours > 0 && (
                                    <div className="text-[10px] text-rose-600 dark:text-rose-400 mt-0.5 font-medium">
                                      +{schedule.overtimeHours}h加班
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className={cn(
                                  'rounded-lg p-2 border border-dashed opacity-50',
                                  shiftConfig.off.color
                                )}>
                                  <div className="flex items-center justify-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span className="text-xs text-primary-400">无排班</span>
                                  </div>
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-4 border-t border-primary-100 dark:border-primary-800">
                <h4 className="text-sm font-semibold text-primary-900 dark:text-white mb-3">班次图例</h4>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(shiftConfig).map(([key, config]) => {
                    const Icon = config.icon;
                    return (
                      <div key={key} className={cn('flex items-center gap-2 px-3 py-1.5 rounded-lg border', config.color)}>
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{config.label}</span>
                        <span className="text-xs opacity-70">({config.hours})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>调班申请列表</CardTitle>
                <CardDescription>
                  处理员工的调班申请，24小时未审批自动通过
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="warning" size="lg" dot pulse={pendingRequests.length > 0}>
                  待审批: {pendingRequests.length}
                </Badge>
                <Badge variant="success" size="lg">
                  已通过: {requests.filter(r => r.status === 'approved').length}
                </Badge>
                <Badge variant="danger" size="lg">
                  已拒绝: {requests.filter(r => r.status === 'rejected').length}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {pendingRequests.length > 0 && (
              <Alert
                variant="warning"
                title="自动审批提醒"
                description="超过24小时未处理的申请将自动生效并标记为已通过"
                className="mb-4"
              />
            )}
            {requests.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto text-primary-300 mb-4" />
                <p className="text-primary-500 dark:text-primary-400">暂无调班申请</p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map(request => {
                  const staff = staffList.find(s => s.id === request.staffId);
                  const isPending = request.status === 'pending';
                  const createdAt = new Date(request.createdAt);
                  const hoursPassed = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
                  const hoursRemaining = Math.max(0, 24 - hoursPassed);
                  return (
                    <Card
                      key={request.id}
                      variant={isPending ? 'gradient' : 'default'}
                      className={cn(
                        'transition-all',
                        isPending && 'border-l-4 border-l-amber-500 bg-amber-50/50 dark:bg-amber-900/10'
                      )}
                    >
                      <CardContent className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="relative">
                              <img
                                src={staff?.avatar}
                                alt={request.staffName}
                                className="w-14 h-14 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold text-xl object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                              {isPending && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                                  <AlertCircle className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <h3 className="text-lg font-bold text-primary-900 dark:text-white">
                                  {request.staffName}
                                </h3>
                                {isPending ? (
                                  <Badge variant="warning" size="md" dot pulse>
                                    待审批
                                  </Badge>
                                ) : request.status === 'approved' ? (
                                  <Badge variant="success" size="md">
                                    已通过
                                  </Badge>
                                ) : (
                                  <Badge variant="danger" size="md">
                                    已拒绝
                                  </Badge>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                                <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                  <Calendar className="w-4 h-4 text-gold-500" />
                                  <span>目标日期: {dayjs(request.targetDate).format('YYYY-MM-DD')}</span>
                                </div>
                                <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                  <Clock className="w-4 h-4 text-gold-500" />
                                  <span>调为: {shiftConfig[request.targetShiftType as keyof typeof shiftConfig]?.label || request.targetShiftType}</span>
                                </div>
                                <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                  <Award className="w-4 h-4 text-gold-500" />
                                  <span>职位: {staff?.position}</span>
                                </div>
                              </div>
                              <div className="mt-3 p-3 bg-primary-50 dark:bg-primary-800/30 rounded-lg">
                                <div className="flex items-start gap-2">
                                  <FileText className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
                                  <div className="flex-1">
                                    <span className="text-xs font-medium text-primary-500 block mb-1">申请理由</span>
                                    <p className="text-sm text-primary-600 dark:text-primary-300">{request.reason}</p>
                                  </div>
                                </div>
                              </div>

                              {isPending && (
                                <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-sm">
                                      剩余自动通过时间: <strong>{hoursRemaining.toFixed(1)}小时</strong>
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <Button
                                      variant="success"
                                      size="sm"
                                      leftIcon={<Check className="w-4 h-4" />}
                                      onClick={() => handleApproveRequest(request)}
                                      disabled={isProcessing}
                                    >
                                      通过申请
                                    </Button>
                                    <Button
                                      variant="danger"
                                      size="sm"
                                      leftIcon={<X className="w-4 h-4" />}
                                      onClick={() => handleRejectRequest(request)}
                                      disabled={isProcessing}
                                    >
                                      拒绝
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setShowRequestDetail(request)}
                                    >
                                      查看详情
                                    </Button>
                                  </div>
                                </div>
                              )}

                              {!isPending && (
                                <div className="mt-3 flex items-center justify-between text-xs text-primary-500 pt-3 border-t border-primary-100 dark:border-primary-800">
                                  <span>申请时间: {dayjs(request.createdAt).format('YYYY-MM-DD HH:mm')}</span>
                                  {request.approvedBy && (
                                    <span>处理人: {request.approvedBy}</span>
                                  )}
                                </div>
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
          isOpen={showRequestDetail !== null}
          onClose={() => setShowRequestDetail(null)}
          title="调班申请详情"
          size="lg"
        >
          {showRequestDetail && (() => {
            const staff = staffList.find(s => s.id === showRequestDetail.staffId);
            const shift = shiftConfig[showRequestDetail.targetShiftType as keyof typeof shiftConfig];
            const ShiftIcon = shift?.icon || Clock;
            return (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-primary-50 dark:bg-primary-800/30 rounded-xl">
                  <img
                    src={staff?.avatar}
                    alt={showRequestDetail.staffName}
                    className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-primary-900 dark:text-white mb-1">
                      {showRequestDetail.staffName}
                    </h3>
                    <p className="text-primary-500">{staff?.position} · {staff?.department}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {staff?.skills.slice(0, 4).map(skill => {
                        const badge = getSkillBadge(skill);
                        return (
                          <span key={skill} className={cn('px-2 py-0.5 text-xs rounded', badge.color)}>
                            {badge.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card>
                    <CardContent>
                      <h4 className="font-semibold text-primary-700 dark:text-primary-200 mb-3">原排班信息</h4>
                      <div className="space-y-2 text-sm">
                        <p><strong>日期:</strong> {dayjs(showRequestDetail.targetDate).format('YYYY-MM-DD dddd')}</p>
                        <p><strong>原班次:</strong> {shiftConfig[showRequestDetail.originalShiftType as keyof typeof shiftConfig]?.label || '-'}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent>
                      <h4 className="font-semibold text-primary-700 dark:text-primary-200 mb-3">申请调整</h4>
                      <div className={cn('p-3 rounded-lg border', shift?.color || '')}>
                        <div className="flex items-center gap-2">
                          <ShiftIcon className="w-5 h-5" />
                          <span className="font-semibold">{shift?.label || showRequestDetail.targetShiftType}</span>
                        </div>
                        <p className="text-xs mt-1 opacity-75">{shift?.hours || ''}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardContent>
                    <h4 className="font-semibold text-primary-700 dark:text-primary-200 mb-2">申请理由</h4>
                    <p className="text-primary-600 dark:text-primary-300">{showRequestDetail.reason}</p>
                  </CardContent>
                </Card>

                {showRequestDetail.status === 'pending' && (
                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      variant="danger"
                      leftIcon={<X className="w-4 h-4" />}
                      onClick={() => handleRejectRequest(showRequestDetail)}
                      disabled={isProcessing}
                    >
                      拒绝申请
                    </Button>
                    <Button
                      variant="success"
                      leftIcon={<Check className="w-4 h-4" />}
                      onClick={() => handleApproveRequest(showRequestDetail)}
                      disabled={isProcessing}
                    >
                      批准申请
                    </Button>
                  </div>
                )}
              </div>
            );
          })()}
        </Modal>
      </div>
    );
  }
