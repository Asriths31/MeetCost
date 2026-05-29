"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyzeMeetingSchema = exports.CreateMeetingSchema = exports.AttendeeSchema = void 0;
const zod_1 = require("zod");
exports.AttendeeSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'Attendee ID is required'),
    name: zod_1.z.string().min(1, 'Attendee name is required'),
    hourlyRate: zod_1.z.number().nonnegative('Hourly rate must be a non-negative number'),
    currency: zod_1.z.string().optional(),
    timezone: zod_1.z.string().optional(),
    participationPercent: zod_1.z.number().min(1).max(100).optional()
});
exports.CreateMeetingSchema = zod_1.z.object({
    attendees: zod_1.z.array(exports.AttendeeSchema).min(1, 'At least one attendee is required'),
    duration: zod_1.z.number().positive('Duration must be a positive number'),
    agenda: zod_1.z.string(),
    scheduledAt: zod_1.z.string().or(zod_1.z.date()).optional()
});
exports.AnalyzeMeetingSchema = zod_1.z.object({
    attendees: zod_1.z.array(exports.AttendeeSchema),
    duration: zod_1.z.number().nonnegative('Duration must be non-negative'),
    agenda: zod_1.z.string(),
    scheduledAt: zod_1.z.string().or(zod_1.z.date()).optional()
});
