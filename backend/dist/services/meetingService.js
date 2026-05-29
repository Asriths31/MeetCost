"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeetingService = void 0;
const exchangeRates = {
    USD: 1.0,
    EUR: 1.08,
    GBP: 1.27,
    JPY: 0.0064,
    CAD: 0.73,
};
class MeetingService {
    meetingRepository;
    highValueKeywords = [
        'decision', 'planning', 'incident', 'customer', 'launch',
        'architecture', 'review', 'production', 'release', 'blocker', 'urgent'
    ];
    lowValueKeywords = [
        'sync', 'catchup', 'status', 'update', 'general', 'misc', 'discussion'
    ];
    constructor(meetingRepository) {
        this.meetingRepository = meetingRepository;
    }
    calculateTimezoneMultiplier(scheduledTime, timezone) {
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
        }
        catch (e) {
            return 1.0; // Fallback
        }
    }
    calculateAttendeeCost(attendee, durationMinutes, scheduledTime) {
        const currency = attendee.currency || 'USD';
        const rateInUSD = attendee.hourlyRate * (exchangeRates[currency] || 1.0);
        const tzMultiplier = this.calculateTimezoneMultiplier(scheduledTime, attendee.timezone || 'UTC');
        const participation = (attendee.participationPercent ?? 100) / 100;
        return rateInUSD * tzMultiplier * participation * (durationMinutes / 60);
    }
    calculateCost(attendees, durationMinutes, scheduledTime = new Date()) {
        const sum = attendees.reduce((sum, att) => {
            return sum + this.calculateAttendeeCost(att, durationMinutes, scheduledTime);
        }, 0);
        return Math.round(sum * 100) / 100;
    }
    analyzeMeeting(attendees, durationMinutes, agenda, scheduledTime = new Date()) {
        const totalCost = this.calculateCost(attendees, durationMinutes, scheduledTime);
        const cleanedAgenda = agenda.trim().toLowerCase();
        let score = 50;
        if (cleanedAgenda.length < 5) {
            score = 0;
        }
        else {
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
        // Green: Agenda specific (>= 70) and Cost low (< 100)
        // Red: Very expensive (> 500) and Weak agenda (< 30)
        // Yellow: Anything else
        let label = 'yellow';
        let text = 'Consider shortening the meeting or sharpening the agenda to make it more productive.';
        if (score >= 70 && totalCost < 100) {
            label = 'green';
            text = 'Proceed with the meeting. The agenda is highly specific and the estimated cost is low.';
        }
        else if (totalCost > 500 && score < 30) {
            label = 'red';
            text = 'Highly expensive meeting with a vague agenda. Strongly consider cancellation. Use Slack or Email instead.';
        }
        else {
            if (totalCost > 500) {
                text = 'This is an expensive meeting. Consider reducing the attendee list or shortening the duration.';
            }
            else if (score < 30) {
                text = 'The agenda is weak or vague. Define clear decisions or topics before holding the meeting.';
            }
            else {
                text = 'Moderate cost/agenda quality. Ensure you keep the meeting on-track and stick to the schedule.';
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
    async saveMeeting(meetingData) {
        const scheduled = meetingData.scheduledAt || new Date();
        const analysis = this.analyzeMeeting(meetingData.attendees, meetingData.duration, meetingData.agenda, scheduled);
        return await this.meetingRepository.save({
            ...meetingData,
            scheduledAt: scheduled,
            totalCost: analysis.totalCost,
            recommendation: analysis.recommendation
        });
    }
    async getAllMeetings() {
        return await this.meetingRepository.findAll();
    }
    async deleteMeeting(id) {
        const deleted = await this.meetingRepository.delete(id);
        return !!deleted;
    }
}
exports.MeetingService = MeetingService;
