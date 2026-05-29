import { MeetingRepository } from '../repositories/meetingRepository';
import { Attendee, IMeeting, Recommendation } from '../types/meeting';

const exchangeRates: Record<string, number> = {
  USD: 1.0,
  EUR: 1.08,
  GBP: 1.27,
  JPY: 0.0064,
  CAD: 0.73,
  INR: 0.012,
};

export class MeetingService {
  private meetingRepository: MeetingRepository;

  private highValueKeywords = [
    'decision', 'planning', 'incident', 'customer', 'launch',
    'architecture', 'review', 'production', 'release', 'blocker', 'urgent'
  ];

  private lowValueKeywords = [
    'sync', 'catchup', 'status', 'update', 'general', 'misc', 'discussion'
  ];

  constructor(meetingRepository: MeetingRepository) {
    this.meetingRepository = meetingRepository;
  }

  calculateTimezoneMultiplier(scheduledTime: Date | string, timezone: string): number {
    try {
      const date = new Date(scheduledTime);
      const hourStr = date.toLocaleTimeString('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        hour12: false
      });
      const hour = parseInt(hourStr, 10);
      
      if (hour >= 22 || hour < 7) {
        return 2.0; // Night-time premium
      }
      if (hour >= 18 || hour < 9) {
        return 1.5; // Off-hours premium
      }
      return 1.0;
    } catch (e) {
      return 1.0; // Fallback
    }
  }

  calculateAttendeeCost(attendee: Attendee, durationMinutes: number, scheduledTime: Date | string): number {
    const currency = attendee.currency || 'USD';
    const rateInUSD = attendee.hourlyRate * (exchangeRates[currency] || 1.0);
    const tzMultiplier = this.calculateTimezoneMultiplier(scheduledTime, attendee.timezone || 'UTC');
    const participation = (attendee.participationPercent ?? 100) / 100;
    
    return rateInUSD * tzMultiplier * participation * (durationMinutes / 60);
  }

  calculateCost(attendees: Attendee[], durationMinutes: number, scheduledTime: Date | string = new Date()): number {
    const sum = attendees.reduce((sum, att) => {
      return sum + this.calculateAttendeeCost(att, durationMinutes, scheduledTime);
    }, 0);
    return Math.round(sum * 100) / 100;
  }

  analyzeMeeting(
    attendees: Attendee[],
    durationMinutes: number,
    agenda: string,
    scheduledTime: Date | string = new Date()
  ): { totalCost: number; recommendation: Recommendation } {
    const totalCost = this.calculateCost(attendees, durationMinutes, scheduledTime);
    const cleanedAgenda = agenda.trim().toLowerCase();

    let score = 50;

    if (cleanedAgenda.length < 5) {
      score = 0;
    } else {
      // Check high value keywords
      this.highValueKeywords.forEach(kw => {
        const regex = new RegExp(`\\b${kw}\\b`, 'g');
        const matches = cleanedAgenda.match(regex);
        if (matches) {
          score += matches.length * 15;
        }
      });

      // Check low value keywords
      this.lowValueKeywords.forEach(kw => {
        const regex = new RegExp(`\\b${kw}\\b`, 'g');
        const matches = cleanedAgenda.match(regex);
        if (matches) {
          score -= matches.length * 10;
        }
      });

      // Cost Penalty: Deduct 1 point for every $25 of estimated meeting cost (capped at a max deduction of 40 points)
      const costPenalty = Math.min(40, Math.floor(totalCost / 25));
      score -= costPenalty;

      // Clamp score
      score = Math.max(0, Math.min(100, score));
    }

    // Recommendation logic:
    // Green: Agenda specific (>= 70)
    // Yellow: Agenda moderate (30 - 69)
    // Red: Agenda weak (< 30)
    let label: 'green' | 'yellow' | 'red' = 'yellow';
    let text = 'Moderate agenda quality. Define clear decisions or topics before holding the meeting to optimize time.';

    if (score >= 70) {
      label = 'green';
      text = 'Proceed with the meeting. The agenda is specific and action-oriented.';
      if (totalCost > 500) {
        text = 'The agenda is specific, but this is a highly expensive meeting. Keep the duration short and focused.';
      }
    } else if (score < 30) {
      label = 'red';
      text = 'Weak or vague agenda. Strongly consider using Slack or Email instead of a meeting.';
      if (totalCost > 500) {
        text = 'Highly expensive meeting with a vague agenda. Strongly consider cancellation. Use Slack or Email instead.';
      }
    } else {
      label = 'yellow';
      text = 'Moderate agenda quality. Define clear decisions or topics before holding the meeting to optimize time.';
      if (totalCost > 500) {
        text = 'This is an expensive meeting with a vague agenda. Consider reducing the attendee list to optimize cost.';
      }
    }

    return {
      totalCost,
      recommendation: {
        score,
        label,
        text
      }
    };
  }

  async saveMeeting(meetingData: Omit<IMeeting, 'createdAt' | 'totalCost' | 'recommendation'>): Promise<IMeeting> {
    const scheduled = meetingData.scheduledAt || new Date();
    const analysis = this.analyzeMeeting(meetingData.attendees, meetingData.duration, meetingData.agenda, scheduled);
    
    return await this.meetingRepository.save({
      ...meetingData,
      scheduledAt: scheduled,
      totalCost: analysis.totalCost,
      recommendation: analysis.recommendation
    });
  }

  async getAllMeetings(): Promise<IMeeting[]> {
    return await this.meetingRepository.findAll();
  }

  async deleteMeeting(id: string): Promise<boolean> {
    const deleted = await this.meetingRepository.delete(id);
    return !!deleted;
  }
}
