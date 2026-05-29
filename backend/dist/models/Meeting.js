"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Meeting = void 0;
const mongoose_1 = require("mongoose");
const AttendeeSchema = new mongoose_1.Schema({
    id: { type: String, required: true },
    name: { type: String, required: true },
    hourlyRate: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    timezone: { type: String, default: 'UTC' },
    participationPercent: { type: Number, default: 100 }
}, { _id: false });
const RecommendationSchema = new mongoose_1.Schema({
    score: { type: Number, required: true },
    label: { type: String, enum: ['green', 'yellow', 'red'], required: true },
    text: { type: String, required: true }
}, { _id: false });
const MeetingSchema = new mongoose_1.Schema({
    attendees: { type: [AttendeeSchema], required: true },
    duration: { type: Number, required: true },
    agenda: { type: String, required: true },
    totalCost: { type: Number, required: true },
    recommendation: { type: RecommendationSchema, required: true },
    scheduledAt: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now }
});
exports.Meeting = (0, mongoose_1.model)('Meeting', MeetingSchema);
