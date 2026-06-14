import type {
  RoomTypeRecommendation,
  MenuItem,
  TimeSlot,
  RoomType,
} from '../types';
import { mockService } from '../mock/mock.service';

export class RecommendationService {
  async recommendRoomTypes(
    checkIn: Date,
    checkOut: Date,
    preferences: { guests: number; budget?: number; floor?: number; facilities?: string[] },
  ): Promise<RoomTypeRecommendation[]> {
    const recommendations = await mockService.recommendRoomTypes(
      checkIn,
      checkOut,
      preferences,
    );

    return recommendations.map(rec => {
      let score = rec.score;
      const reasons: string[] = [rec.reason];

      if (preferences.floor) {
        const floorPreferenceFactor = 0.1;
        score = Math.round(score * (1 + floorPreferenceFactor));
        reasons.push(`${preferences.floor}楼优先`);
      }

      if (preferences.facilities && preferences.facilities.length > 0) {
        const matchedFacilities = preferences.facilities.filter(f =>
          rec.roomType.facilities.includes(f),
        );
        if (matchedFacilities.length > 0) {
          score += matchedFacilities.length * 3;
          reasons.push(`包含${matchedFacilities.join('、')}`);
        }
      }

      return {
        ...rec,
        score: Math.min(100, score),
        reason: reasons.join('，'),
      };
    });
  }

  async recommendMenuItems(
    category?: string,
    limit: number = 5,
    preferences?: { maxPrice?: number; includeTags?: string[]; excludeTags?: string[] },
  ): Promise<MenuItem[]> {
    let items = await mockService.recommendMenuItems(category, limit);

    if (preferences?.maxPrice) {
      items = items.filter(item => item.price <= preferences.maxPrice);
    }

    if (preferences?.includeTags && preferences.includeTags.length > 0) {
      items = items.filter(item =>
        preferences.includeTags!.some(tag =>
          item.name.includes(tag) || item.category.includes(tag),
        ),
      );
    }

    if (preferences?.excludeTags && preferences.excludeTags.length > 0) {
      items = items.filter(item =>
        !preferences.excludeTags!.some(tag =>
          item.name.includes(tag) || item.category.includes(tag),
        ),
      );
    }

    return items.slice(0, limit);
  }

  async recommendWellnessSlots(
    facilityId: string,
    date: Date,
    preferences?: { preferredTime?: 'morning' | 'afternoon' | 'evening'; avoidPeak?: boolean },
  ): Promise<TimeSlot[]> {
    let slots = await mockService.recommendWellnessSlots(facilityId, date);

    if (preferences?.preferredTime) {
      const timeRanges = {
        morning: ['06:00', '12:00'],
        afternoon: ['12:00', '18:00'],
        evening: ['18:00', '22:00'],
      };
      const [start, end] = timeRanges[preferences.preferredTime];
      slots = slots.filter(slot => slot.startTime >= start && slot.startTime < end);
    }

    if (preferences?.avoidPeak) {
      slots = slots.filter(slot => slot.currentCapacity / slot.maxCapacity < 0.7);
    }

    return slots;
  }

  async recommendMeetingRooms(
    capacity: number,
    date: Date,
    startTime: string,
    endTime: string,
    facilities?: string[],
  ): Promise<{ id: string; name: string; matchScore: number; available: boolean }[]> {
    const rooms = await mockService.getMeetingRooms();

    const results = rooms.map(room => {
      let score = 0;

      if (room.capacity >= capacity) {
        score += 40;
        if (room.capacity <= capacity * 1.5) {
          score += 20;
        }
      } else {
        score -= 50;
      }

      if (facilities && facilities.length > 0) {
        const matched = facilities.filter(f => room.facilities.includes(f));
        score += matched.length * 10;
      }

      return {
        id: room.id,
        name: room.name,
        matchScore: Math.max(0, Math.min(100, score)),
        available: true,
      };
    });

    for (const result of results) {
      const hasConflict = await mockService.checkBookingConflict(
        'meeting',
        result.id,
        new Date(`${date.toISOString().split('T')[0]}T${startTime}`),
        new Date(`${date.toISOString().split('T')[0]}T${endTime}`),
      );
      result.available = !hasConflict;
    }

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  async getDynamicPricing(
    roomTypeId: string,
    checkIn: Date,
    checkOut: Date,
  ): Promise<{ basePrice: number; dynamicPrice: number; demandFactor: number; reason: string }> {
    const roomTypes = await mockService.getRoomTypes();
    const roomType = roomTypes.find(rt => rt.id === roomTypeId);
    if (!roomType) throw new Error('房型不存在');

    const nights = Math.ceil(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24),
    );

    const dayOfWeek = new Date(checkIn).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const season = this.getSeason(new Date(checkIn));

    let demandFactor = 1.0;
    const reasons: string[] = [];

    if (isWeekend) {
      demandFactor += 0.15;
      reasons.push('周末价格调整');
    }

    if (season === 'peak') {
      demandFactor += 0.2;
      reasons.push('旺季价格调整');
    } else if (season === 'low') {
      demandFactor -= 0.1;
      reasons.push('淡季优惠');
    }

    if (nights >= 7) {
      demandFactor -= 0.1;
      reasons.push('长住优惠');
    } else if (nights >= 3) {
      demandFactor -= 0.05;
      reasons.push('连住优惠');
    }

    const randomFactor = 0.95 + Math.random() * 0.1;
    demandFactor *= randomFactor;
    demandFactor = Math.max(0.7, Math.min(1.5, demandFactor));

    const dynamicPrice = Math.round(roomType.basePrice * demandFactor);

    return {
      basePrice: roomType.basePrice,
      dynamicPrice,
      demandFactor,
      reason: reasons.join('，') || '基础定价',
    };
  }

  private getSeason(date: Date): 'peak' | 'normal' | 'low' {
    const month = date.getMonth() + 1;

    if ([1, 2, 7, 8, 10].includes(month)) {
      return 'peak';
    } else if ([3, 4, 11, 12].includes(month)) {
      return 'normal';
    } else {
      return 'low';
    }
  }

  async getBestTimeToBook(
    checkIn: Date,
    daysAhead: number = 30,
  ): Promise<{ date: Date; priceEstimate: number; recommendation: string }[]> {
    const roomTypes = await mockService.getRoomTypes();
    const avgBasePrice = roomTypes.reduce((sum, rt) => sum + rt.basePrice, 0) / roomTypes.length;

    const results: { date: Date; priceEstimate: number; recommendation: string }[] = [];

    for (let i = 0; i < daysAhead; i++) {
      const date = new Date(checkIn);
      date.setDate(date.getDate() - (daysAhead - i));

      const { dynamicPrice, reason } = await this.getDynamicPricing(
        roomTypes[0].id,
        date,
        new Date(date.getTime() + 2 * 24 * 60 * 60 * 1000),
      );

      let recommendation = '价格适中';
      if (dynamicPrice < avgBasePrice * 0.9) {
        recommendation = '建议立即预订';
      } else if (dynamicPrice > avgBasePrice * 1.1) {
        recommendation = '可考虑观望';
      }

      results.push({
        date,
        priceEstimate: dynamicPrice,
        recommendation,
      });
    }

    return results;
  }
}

export const recommendationService = new RecommendationService();
