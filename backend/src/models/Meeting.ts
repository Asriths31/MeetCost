import { Schema, model, Document } from 'mongoose';
import { IMeeting } from '../types/meeting';

export interface MeetingDocument extends IMeeting, Document {}

const AttendeeSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  hourlyRate: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  timezone: { type: String, default: 'UTC' },
  participationPercent: { type: Number, default: 100 }
}, { _id: false });

const RecommendationSchema = new Schema({
  score: { type: Number, required: true },
  label: { type: String, enum: ['green', 'yellow', 'red'], required: true },
  text: { type: String, required: true }
}, { _id: false });

const MeetingSchema = new Schema<MeetingDocument>({
  attendees: { type: [AttendeeSchema], required: true },
  duration: { type: Number, required: true },
  agenda: { type: String, required: true },
  totalCost: { type: Number, required: true },
  recommendation: { type: RecommendationSchema, required: true },
  scheduledAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

export const Meeting = model<MeetingDocument>('Meeting', MeetingSchema);
