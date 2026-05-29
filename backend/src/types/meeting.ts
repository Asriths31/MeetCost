export interface Attendee {
  id: string;
  name: string;
  hourlyRate: number;
  currency?: string;
  timezone?: string;
  participationPercent?: number;
}

export interface Recommendation {
  score: number;
  label: 'green' | 'yellow' | 'red';
  text: string;
}

export interface IMeeting {
  attendees: Attendee[];
  duration: number;
  agenda: string;
  totalCost: number;
  recommendation: Recommendation;
  scheduledAt?: Date;
  createdAt: Date;
}
