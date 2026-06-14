import type { EnergyRecord } from '../../types';

const now = new Date();

const weatherConditions = ['晴', '多云', '阴', '小雨', '中雨', '雷阵雨'];

const generateEnergyRecords = (): EnergyRecord[] => {
  const records: EnergyRecord[] = [];
  const baseElectricity = 800;
  const baseWater = 150;
  const baseGas = 200;
  
  for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
    const date = new Date(now);
    date.setDate(date.getDate() - dayOffset);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const month = date.getMonth();
    const isHeatingSeason = month < 3 || month >= 11;
    const isCoolingSeason = month >= 5 && month <= 9;
    
    const weatherIndex = Math.floor(Math.random() * weatherConditions.length);
    const weather = weatherConditions[weatherIndex];
    const baseTemp = isHeatingSeason ? 5 : isCoolingSeason ? 28 : 18;
    const temperature = baseTemp + Math.floor(Math.random() * 10) - 5;
    const humidity = 40 + Math.floor(Math.random() * 40);
    
    const weekendFactor = isWeekend ? 1.2 : 1.0;
    const weatherFactor = weather === '晴' ? 1.1 : weather.includes('雨') ? 0.9 : 1.0;
    const seasonFactor = isHeatingSeason || isCoolingSeason ? 1.3 : 1.0;
    
    const electricityUsage = baseElectricity * weekendFactor * weatherFactor * seasonFactor * (0.9 + Math.random() * 0.2);
    const waterUsage = baseWater * weekendFactor * weatherFactor * (0.9 + Math.random() * 0.2);
    const gasUsage = baseGas * weekendFactor * (isHeatingSeason ? 1.5 : 1.0) * (0.9 + Math.random() * 0.2);
    
    const hvacRatio = isHeatingSeason || isCoolingSeason ? 0.4 : 0.2;
    const lightingRatio = 0.15;
    
    const electricityCost = electricityUsage * 1.2;
    const waterCost = waterUsage * 5.5;
    const gasCost = gasUsage * 3.8;
    const hvacCost = electricityUsage * hvacRatio * 1.2;
    const lightingCost = electricityUsage * lightingRatio * 1.2;
    
    records.push({
      id: `energy-daily-${String(30 - dayOffset).padStart(3, '0')}`,
      date: dateStr,
      building: 'A座',
      electricityUsage: Math.round(electricityUsage * 100) / 100,
      electricityCost: Math.round(electricityCost * 100) / 100,
      waterUsage: Math.round(waterUsage * 100) / 100,
      waterCost: Math.round(waterCost * 100) / 100,
      gasUsage: Math.round(gasUsage * 100) / 100,
      gasCost: Math.round(gasCost * 100) / 100,
      hvacUsage: Math.round(electricityUsage * hvacRatio * 100) / 100,
      hvacCost: Math.round(hvacCost * 100) / 100,
      lightingUsage: Math.round(electricityUsage * lightingRatio * 100) / 100,
      lightingCost: Math.round(lightingCost * 100) / 100,
      totalCost: Math.round((electricityCost + waterCost + gasCost) * 100) / 100,
      temperature,
      humidity,
      occupancyRate: Math.round(60 + Math.random() * 35),
      weatherCondition: weather,
      notes: isHeatingSeason ? '供暖季节，能耗较高' : isCoolingSeason ? '制冷季节，能耗较高' : undefined,
      createdAt: date.toISOString(),
      updatedAt: now.toISOString()
    });
    
    for (let hour = 0; hour < 24; hour++) {
      const hourFactor = hour >= 8 && hour <= 22 ? 1.5 : 0.5;
      const hourElectricity = electricityUsage / 24 * hourFactor * (0.9 + Math.random() * 0.2);
      const hourWater = waterUsage / 24 * hourFactor * (0.9 + Math.random() * 0.2);
      const hourGas = gasUsage / 24 * hourFactor * (0.9 + Math.random() * 0.2);
      
      records.push({
        id: `energy-hourly-${String(30 - dayOffset).padStart(3, '0')}-${String(hour).padStart(2, '0')}`,
        date: dateStr,
        hour,
        building: 'A座',
        floor: undefined,
        area: undefined,
        electricityUsage: Math.round(hourElectricity * 100) / 100,
        electricityCost: Math.round(hourElectricity * 1.2 * 100) / 100,
        waterUsage: Math.round(hourWater * 100) / 100,
        waterCost: Math.round(hourWater * 5.5 * 100) / 100,
        gasUsage: Math.round(hourGas * 100) / 100,
        gasCost: Math.round(hourGas * 3.8 * 100) / 100,
        totalCost: Math.round((hourElectricity * 1.2 + hourWater * 5.5 + hourGas * 3.8) * 100) / 100,
        createdAt: date.toISOString(),
        updatedAt: now.toISOString()
      });
    }
    
    for (let floor = 1; floor <= 25; floor++) {
      const floorFactor = floor <= 10 ? 0.85 : floor <= 20 ? 1.0 : 1.15;
      const floorElectricity = electricityUsage / 25 * floorFactor * (0.9 + Math.random() * 0.2);
      const floorWater = waterUsage / 25 * floorFactor * (0.9 + Math.random() * 0.2);
      
      records.push({
        id: `energy-floor-${String(30 - dayOffset).padStart(3, '0')}-${String(floor).padStart(2, '0')}`,
        date: dateStr,
        building: 'A座',
        floor: String(floor),
        area: floor <= 10 ? '客房区' : floor <= 20 ? '行政楼层' : '总统套房',
        electricityUsage: Math.round(floorElectricity * 100) / 100,
        electricityCost: Math.round(floorElectricity * 1.2 * 100) / 100,
        waterUsage: Math.round(floorWater * 100) / 100,
        waterCost: Math.round(floorWater * 5.5 * 100) / 100,
        gasUsage: 0,
        gasCost: 0,
        totalCost: Math.round((floorElectricity * 1.2 + floorWater * 5.5) * 100) / 100,
        createdAt: date.toISOString(),
        updatedAt: now.toISOString()
      });
    }
  }
  
  return records;
};

export const mockEnergyRecords: EnergyRecord[] = generateEnergyRecords();

export const getDailyEnergyRecords = () => mockEnergyRecords.filter(r => !r.hour && !r.floor);

export const getHourlyEnergyRecords = (date: string) => mockEnergyRecords.filter(r => r.date === date && r.hour !== undefined);

export const getFloorEnergyRecords = (date: string) => mockEnergyRecords.filter(r => r.date === date && r.floor !== undefined);

export const getEnergySummary = () => {
  const dailyRecords = getDailyEnergyRecords();
  const last30Days = dailyRecords.slice(-30);
  const last7Days = dailyRecords.slice(-7);
  const today = dailyRecords[dailyRecords.length - 1];
  const yesterday = dailyRecords[dailyRecords.length - 2];
  
  const sum = (records: EnergyRecord[], key: keyof EnergyRecord) => 
    records.reduce((acc, r) => acc + (r[key] as number || 0), 0);
  
  return {
    today: {
      electricity: today.electricityUsage,
      water: today.waterUsage,
      gas: today.gasUsage,
      totalCost: today.totalCost
    },
    yesterday: {
      electricity: yesterday.electricityUsage,
      water: yesterday.waterUsage,
      gas: yesterday.gasUsage,
      totalCost: yesterday.totalCost
    },
    last7Days: {
      electricity: sum(last7Days, 'electricityUsage'),
      water: sum(last7Days, 'waterUsage'),
      gas: sum(last7Days, 'gasUsage'),
      totalCost: sum(last7Days, 'totalCost'),
      dailyAverage: sum(last7Days, 'totalCost') / 7
    },
    last30Days: {
      electricity: sum(last30Days, 'electricityUsage'),
      water: sum(last30Days, 'waterUsage'),
      gas: sum(last30Days, 'gasUsage'),
      totalCost: sum(last30Days, 'totalCost'),
      dailyAverage: sum(last30Days, 'totalCost') / 30
    }
  };
};

export default mockEnergyRecords;
