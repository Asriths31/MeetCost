import { z } from 'zod';

export const AttendeeSchema = z.object({
  id: z.string().min(1, 'Attendee ID is required'),
  name: z.string().min(1, 'Attendee name is required'),
  hourlyRate: z.number().nonnegative('Hourly rate must be a non-negative number'),
  currency: z.string().optional(),
  timezone: z.string().optional(),
  participationPercent: z.number().min(1).max(100).optional()
});

export const CreateMeetingSchema = z.object({
  attendees: z.array(AttendeeSchema).min(1, 'At least one attendee is required'),
  duration: z.number().positive('Duration must be a positive number'),
  agenda: z.string(),
  scheduledAt: z.string().or(z.date()).optional()
});

export const AnalyzeMeetingSchema = z.object({
  attendees: z.array(AttendeeSchema),
  duration: z.number().nonnegative('Duration must be non-negative'),
  agenda: z.string(),
  scheduledAt: z.string().or(z.date()).optional()
});
