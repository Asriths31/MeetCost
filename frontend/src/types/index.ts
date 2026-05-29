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

export interface Meeting {
  _id: string;
  attendees: Attendee[];
  duration: number;
  agenda: string;
  totalCost: number;
  recommendation: Recommendation;
  scheduledAt?: string;
  createdAt: string;
}

export interface CreateMeetingRequest {
  attendees: Attendee[];
  duration: number;
  agenda: string;
  scheduledAt?: string;
}

export interface AnalyzeMeetingRequest {
  attendees: Attendee[];
  duration: number;
  agenda: string;
  scheduledAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Array<{ path: string; message: string }>;
}
