import { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Droplets,
  Flame,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Thermometer,
  Lightbulb,
  Wind,
  Power,
  Moon,
  Sun,
  Calendar,
  Building2,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Info,
} from 'lucide-react';
import dayjs from 'dayjs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { StatCard } from '@/components/ui/StatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { mockService } from '@/mock/mock.service';
import { cn } from '@/lib/utils';
import type { EnergyRecord } from '@/types';

type RangeType = '7d' | '30d';

interface EnergyAlert {
  id: string;
  type: 'electricity' | 'water' | 'gas';
  date: string;
  level: 'warning' | 'danger';
  description: string;
  anomalyPercent: number;
  suggestion: string;
}

export default function Energy() {
  const [energyRecords, setEnergyRecords] = useState<EnergyRecord[]>([]);
  const [range, setRange] = useState<RangeType>('30d');
  const [autoControl, setAutoControl] = useState({
    hvac: true,
    lighting: true,
    hotWater: false,
  });
  const [occupancyRate, setOccupancyRate] = useState(72);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      setAutoControl(prev => ({ ...prev }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    const result = mockService.getEnergyRecords(1, 1000);
    const dailyRecords = result.items.filter(r => r.hour === undefined);
    setEnergyRecords(dailyRecords.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  };

  const summary = useMemo(() => mockService.getEnergyOverview(), []);

  const dailyRecords = useMemo(() => {
    const days = range === '7d' ? 7 : 30;
    return energyRecords.slice(-days);
  }, [energyRecords, range]);

  const chartData = useMemo(() => {
    return dailyRecords.map(r => ({
      name: dayjs(r.date).format('MM/DD'),
      electricity: Math.round(r.electricityUsage),
      water: Math.round(r.waterUsage),
      gas: Math.round(r.gasUsage),
    }));
  }, [dailyRecords]);

  const periodStats = useMemo(() => {
    const current = dailyRecords;
    const totalDays = current.length;
    if (totalDays === 0) return { electricity: 0, water: 0, gas: 0, avgDaily: 0 };

    const electricity = current.reduce((s, r) => s + r.electricityUsage, 0);
    const water = current.reduce((s, r) => s + r.waterUsage, 0);
    const gas = current.reduce((s, r) => s + r.gasUsage, 0);
    const totalCost = current.reduce((s, r) => s + r.totalCost, 0);

    return {
      electricity: Math.round(electricity * 100) / 100,
      water: Math.round(water * 100) / 100,
      gas: Math.round(gas * 100) / 100,
      avgDaily: Math.round((totalCost / totalDays) * 100) / 100,
    };
  }, [dailyRecords]);

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return Math.round(((current - previous) / previous) * 100 * 100) / 100;
  };

  const todayChange = {
    electricity: calculateChange(summary.today.electricity, summary.yesterday.electricity),
    water: calculateChange(summary.today.water, summary.yesterday.water),
    gas: calculateChange(summary.today.gas, summary.yesterday.gas),
  };

  const energyAlerts = useMemo((): EnergyAlert[] => {
    const alerts: EnergyAlert[] = [];
    const records = energyRecords.slice(-14);

    for (let i = 2; i < records.length; i++) {
      const r = records[i];
      const avg = (records[i - 1].electricityUsage + records[i - 2].electricityUsage) / 2;
      const elecChange = ((r.electricityUsage - avg) / avg) * 100;
      if (elecChange > 25) {
        alerts.push({
          id: `elec-${r.date}`,
          type: 'electricity',
          date: r.date,
          level: elecChange > 40 ? 'danger' : 'warning',
          description: `用电异常波动 ${elecChange.toFixed(1)}%，${r.weatherCondition ? `${r.weatherCondition}天气` : '无特殊天气'}，入住率${r.occupancyRate || 0}%`,
          anomalyPercent: elecChange,
          suggestion: r.occupancyRate && r.occupancyRate < 60
            ? '建议检查无人区域空调/照明是否关闭，排查设备漏电可能'
            : '建议核对大型设备运行时间表，确认是否有设备异常启动',
        });
      }

      const waterAvg = (records[i - 1].waterUsage + records[i - 2].waterUsage) / 2;
      const waterChange = ((r.waterUsage - waterAvg) / waterAvg) * 100;
      if (waterChange > 30) {
        alerts.push({
          id: `water-${r.date}`,
          type: 'water',
          date: r.date,
          level: waterChange > 50 ? 'danger' : 'warning',
          description: `用水异常增长 ${waterChange.toFixed(1)}%，用水量${r.waterUsage.toFixed(0)}吨`,
          anomalyPercent: waterChange,
          suggestion: '建议检查客房卫生间、厨房及泳池水循环系统是否存在跑冒滴漏',
        });
      }
    }

    return alerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);
  }, [energyRecords]);

  const todayRecord = energyRecords[energyRecords.length - 1];

  const typeConfig = {
    electricity: {
      label: '电力',
      color: '#d4af37',
      bgLight: 'bg-gold-50 dark:bg-gold-900/20',
      borderLight: 'border-gold-200 dark:border-gold-800',
      text: 'text-gold-600 dark:text-gold-400',
      icon: Zap,
      unit: 'kWh',
    },
    water: {
      label: '用水',
      color: '#0ea5e9',
      bgLight: 'bg-sky-50 dark:bg-sky-900/20',
      borderLight: 'border-sky-200 dark:border-sky-800',
      text: 'text-sky-600 dark:text-sky-400',
      icon: Droplets,
      unit: '吨',
    },
    gas: {
      label: '燃气',
      color: '#f97316',
      bgLight: 'bg-orange-50 dark:bg-orange-900/20',
      borderLight: 'border-orange-200 dark:border-orange-800',
      text: 'text-orange-600 dark:text-orange-400',
      icon: Flame,
      unit: 'm³',
    },
  };

  const toggleControl = (key: keyof typeof autoControl) => {
    setAutoControl(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getSuggestedTemperature = () => {
    if (!todayRecord) return 24;
    const temp = todayRecord.temperature || 22;
    if (temp >= 30) return 22;
    if (temp >= 26) return 24;
    if (temp <= 5) return 26;
    if (temp <= 10) return 24;
    return 25;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-white font-display">
            能耗监控中心
          </h1>
          <p className="text-primary-500 dark:text-primary-400 mt-1">
            实时监控酒店电水气能耗，智能优化能源分配
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary-100 dark:bg-primary-800/50 p-1 rounded-xl">
          {(['7d', '30d'] as RangeType[]).map(r => (
            <Button
              key={r}
              variant={range === r ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setRange(r)}
              leftIcon={<Calendar className="w-4 h-4" />}
            >
              {r === '7d' ? '近7天' : '近30天'}
            </Button>
          ))}
        </div>
      </div>

      {todayRecord && todayRecord.temperature !== undefined && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="今日用电量"
            value={Math.round(summary.today.electricity)}
            suffix="kWh"
            icon={<Zap className="w-6 h-6" />}
            color="warning"
            trend={todayChange.electricity >= 0 ? 'up' : 'down'}
            trendValue={`${Math.abs(todayChange.electricity)}% 较昨日`}
          />
          <StatCard
            title="今日用水量"
            value={Math.round(summary.today.water)}
            suffix="吨"
            icon={<Droplets className="w-6 h-6" />}
            color="primary"
            trend={todayChange.water >= 0 ? 'up' : 'down'}
            trendValue={`${Math.abs(todayChange.water)}% 较昨日`}
          />
          <StatCard
            title="今日用气量"
            value={Math.round(summary.today.gas)}
            suffix="m³"
            icon={<Flame className="w-6 h-6" />}
            color="danger"
            trend={todayChange.gas >= 0 ? 'up' : 'down'}
            trendValue={`${Math.abs(todayChange.gas)}% 较昨日`}
          />
          <StatCard
            title="今日能耗费用"
            value={Math.round(summary.today.totalCost / 1000 * 100) / 100}
            suffix="千元"
            icon={<Activity className="w-6 h-6" />}
            color="success"
            trend="neutral"
            trendValue={`日均${(summary.last30Days.dailyAverage).toFixed(0)}元`}
          />
        </div>
      )}

      {todayRecord && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-gold-500" />
                  今日环境与入住概况
                </CardTitle>
                <CardDescription>{dayjs().format('YYYY年MM月DD日 dddd')}</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="default" size="lg">
                  {todayRecord.weatherCondition || '晴'}
                </Badge>
                <Badge variant="gold" size="lg">
                  入住率 {todayRecord.occupancyRate || 70}%
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className={cn('p-4 rounded-xl border', typeConfig.electricity.bgLight, typeConfig.electricity.borderLight)}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center bg-white/50 dark:bg-primary-900/50', typeConfig.electricity.text)}>
                    <Zap className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-200">电费</span>
                </div>
                <p className={cn('text-2xl font-bold', typeConfig.electricity.text)}>
                  ¥{(todayRecord.electricityCost).toFixed(0)}
                </p>
                <p className="text-xs text-primary-500 mt-1">¥1.20/kWh</p>
              </div>
              <div className={cn('p-4 rounded-xl border', typeConfig.water.bgLight, typeConfig.water.borderLight)}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center bg-white/50 dark:bg-primary-900/50', typeConfig.water.text)}>
                    <Droplets className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-200">水费</span>
                </div>
                <p className={cn('text-2xl font-bold', typeConfig.water.text)}>
                  ¥{(todayRecord.waterCost).toFixed(0)}
                </p>
                <p className="text-xs text-primary-500 mt-1">¥5.50/吨</p>
              </div>
              <div className={cn('p-4 rounded-xl border', typeConfig.gas.bgLight, typeConfig.gas.borderLight)}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center bg-white/50 dark:bg-primary-900/50', typeConfig.gas.text)}>
                    <Flame className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-200">燃气费</span>
                </div>
                <p className={cn('text-2xl font-bold', typeConfig.gas.text)}>
                  ¥{(todayRecord.gasCost).toFixed(0)}
                </p>
                <p className="text-xs text-primary-500 mt-1">¥3.80/m³</p>
              </div>
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/50 dark:bg-primary-900/50 text-emerald-600 dark:text-emerald-400">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-200">节能评估</span>
                </div>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {(1 - summary.today.totalCost / (summary.last30Days.dailyAverage * 1.1)) * 100 > 0 ? '-' : '+'}
                  {Math.abs(((1 - summary.today.totalCost / (summary.last30Days.dailyAverage * 1.1)) * 100)).toFixed(1)}%
                </p>
                <p className="text-xs text-primary-500 mt-1">对比30日均值</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <AreaChart
            title={`近${range === '7d' ? '7' : '30'}天能耗趋势图`}
            data={chartData}
            height={380}
            gradient
            areas={[
              { key: 'electricity', name: '电力 (kWh)', color: '#d4af37', stacked: true },
              { key: 'water', name: '用水 (吨)', color: '#0ea5e9', stacked: true },
              { key: 'gas', name: '燃气 (m³)', color: '#f97316', stacked: true },
            ]}
            xAxisKey="name"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Power className="w-5 h-5 text-gold-500" />
              智能控制系统
            </CardTitle>
            <CardDescription>根据入住率和环境数据自动调节</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {todayRecord && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-gold-50 to-sky-50 dark:from-gold-900/20 dark:to-sky-900/20 border border-gold-200 dark:border-gold-800">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-primary-900 dark:text-white text-sm">AI节能建议</h4>
                    <p className="text-xs text-primary-500 mt-0.5">基于今日数据分析</p>
                  </div>
                  <Badge variant="gold">实时</Badge>
                </div>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2 text-primary-700 dark:text-primary-200">
                    <Info className="w-4 h-4 text-gold-500 mt-0.5 shrink-0" />
                    <span>当前入住率{todayRecord.occupancyRate}%，建议关闭5-8层公共区域照明</span>
                  </li>
                  <li className="flex items-start gap-2 text-primary-700 dark:text-primary-200">
                    <Info className="w-4 h-4 text-sky-500 mt-0.5 shrink-0" />
                    <span>室外{todayRecord.temperature}°C，空调建议设定{getSuggestedTemperature()}°C</span>
                  </li>
                  <li className="flex items-start gap-2 text-primary-700 dark:text-primary-200">
                    <Info className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>预计今日可节约能耗约 <strong>¥{(summary.today.totalCost * 0.08).toFixed(0)}</strong></span>
                  </li>
                </ul>
              </div>
            )}

            {[
              { key: 'hvac' as const, label: '中央空调系统', icon: Wind, desc: '根据入住率分区调节', temp: getSuggestedTemperature(), unit: '°C' },
              { key: 'lighting' as const, label: '公共区域照明', icon: Lightbulb, desc: '光线感应+定时控制', temp: occupancyRate > 60 ? 80 : 50, unit: '%' },
              { key: 'hotWater' as const, label: '24小时热水', icon: Thermometer, desc: '智能恒温循环系统', temp: 45, unit: '°C' },
            ].map(item => {
              const isOn = autoControl[item.key];
              const Icon = item.icon;
              return (
                <div key={item.key} className={cn(
                  'p-4 rounded-xl border-2 transition-all',
                  isOn
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                    : 'bg-primary-50 dark:bg-primary-800/30 border-primary-200 dark:border-primary-700'
                )}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center transition-colors',
                        isOn ? 'bg-emerald-500 text-white' : 'bg-primary-200 dark:bg-primary-700 text-primary-500'
                      )}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-primary-900 dark:text-white">{item.label}</h4>
                        <p className="text-xs text-primary-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleControl(item.key)}
                      className={cn(
                        'relative w-12 h-7 rounded-full transition-colors shrink-0',
                        isOn ? 'bg-emerald-500' : 'bg-primary-300 dark:bg-primary-600'
                      )}
                    >
                      <span className={cn(
                        'absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform',
                        isOn ? 'translate-x-5' : 'translate-x-0.5'
                      )} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-dashed border-primary-200 dark:border-primary-700">
                    <div className="flex items-center gap-2">
                      {isOn ? <Sun className="w-4 h-4 text-emerald-500" /> : <Moon className="w-4 h-4 text-primary-400" />}
                      <span className={cn('text-sm font-medium', isOn ? 'text-emerald-700 dark:text-emerald-300' : 'text-primary-500')}>
                        {isOn ? '智能运行中' : '手动模式'}
                      </span>
                    </div>
                    {isOn && (
                      <span className="text-sm font-bold text-primary-700 dark:text-primary-200">
                        {item.temp}{item.unit}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gold-100 dark:bg-gold-900/30 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-gold-600 dark:text-gold-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-primary-900 dark:text-white">近{range === '7d' ? 7 : 30}天用电</h4>
                  <p className="text-xs text-primary-500">累计</p>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 text-gold-500" />
            </div>
            <p className="text-3xl font-bold text-primary-900 dark:text-white mb-1">
              {periodStats.electricity.toLocaleString()}
              <span className="text-base font-normal text-primary-500 ml-1">kWh</span>
            </p>
            <p className="text-xs text-primary-500">
              约 <span className="font-semibold text-gold-600 dark:text-gold-400">¥{(periodStats.electricity * 1.2 / 1000).toFixed(2)}</span> 千元
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center">
                  <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-primary-900 dark:text-white">近{range === '7d' ? 7 : 30}天用水</h4>
                  <p className="text-xs text-primary-500">累计</p>
                </div>
              </div>
              <ArrowDownRight className="w-5 h-5 text-sky-500" />
            </div>
            <p className="text-3xl font-bold text-primary-900 dark:text-white mb-1">
              {periodStats.water.toLocaleString()}
              <span className="text-base font-normal text-primary-500 ml-1">吨</span>
            </p>
            <p className="text-xs text-primary-500">
              约 <span className="font-semibold text-sky-600 dark:text-sky-400">¥{(periodStats.water * 5.5 / 1000).toFixed(2)}</span> 千元
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-primary-900 dark:text-white">近{range === '7d' ? 7 : 30}天用燃气</h4>
                  <p className="text-xs text-primary-500">累计</p>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-3xl font-bold text-primary-900 dark:text-white mb-1">
              {periodStats.gas.toLocaleString()}
              <span className="text-base font-normal text-primary-500 ml-1">m³</span>
            </p>
            <p className="text-xs text-primary-500">
              约 <span className="font-semibold text-orange-600 dark:text-orange-400">¥{(periodStats.gas * 3.8 / 1000).toFixed(2)}</span> 千元
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                能耗异常告警
                {energyAlerts.length > 0 && (
                  <Badge variant="danger" size="sm" dot pulse>
                    {energyAlerts.filter(a => a.level === 'danger').length}严重
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>检测到的异常能耗波动记录</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {energyAlerts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <TrendingDown className="w-8 h-8 text-emerald-500" />
              </div>
              <p className="text-lg font-semibold text-primary-900 dark:text-white mb-1">能耗运行平稳</p>
              <p className="text-primary-500 dark:text-primary-400">近两周未检测到异常能耗波动</p>
            </div>
          ) : (
            <div className="space-y-3">
              {energyAlerts.map(alert => {
                const config = typeConfig[alert.type];
                const TypeIcon = config.icon;
                return (
                  <div
                    key={alert.id}
                    className={cn(
                      'p-4 rounded-xl border-l-4 transition-all hover:shadow-md',
                      alert.level === 'danger'
                        ? 'bg-red-50 dark:bg-red-900/10 border-red-500 border border-red-100 dark:border-red-900/30'
                        : 'bg-amber-50 dark:bg-amber-900/10 border-amber-500 border border-amber-100 dark:border-amber-900/30'
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center shrink-0',
                        alert.level === 'danger' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                      )}>
                        <TypeIcon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <Badge variant={alert.level === 'danger' ? 'danger' : 'warning'} size="md">
                            {alert.level === 'danger' ? '严重异常' : '波动告警'}
                          </Badge>
                          <span className={cn('px-2 py-0.5 rounded text-xs font-semibold', config.bgLight, config.text)}>
                            {config.label}能耗
                          </span>
                          <span className="text-xs text-primary-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {dayjs(alert.date).format('YYYY-MM-DD')}
                          </span>
                        </div>
                        <p className={cn(
                          'text-sm font-semibold mb-2',
                          alert.level === 'danger' ? 'text-red-700 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'
                        )}>
                          {alert.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-primary-500">异常幅度</span>
                            <span className={cn(
                              'text-sm font-bold px-2 py-0.5 rounded',
                              alert.level === 'danger' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            )}>
                              +{alert.anomalyPercent.toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-xs text-primary-500">建议: </span>
                            <span className="text-xs text-primary-600 dark:text-primary-300">{alert.suggestion}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        查看详情
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
