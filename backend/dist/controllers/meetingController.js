"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeetingController = void 0;
const meetingValidator_1 = require("../validators/meetingValidator");
class MeetingController {
    meetingService;
    constructor(meetingService) {
        this.meetingService = meetingService;
    }
    saveMeeting = async (req, res, next) => {
        try {
            const validatedData = meetingValidator_1.CreateMeetingSchema.parse(req.body);
            const scheduledAtDate = validatedData.scheduledAt ? new Date(validatedData.scheduledAt) : undefined;
            const meeting = await this.meetingService.saveMeeting({
                ...validatedData,
                scheduledAt: scheduledAtDate
            });
            res.status(201).json({
                success: true,
                data: meeting
            });
        }
        catch (error) {
            next(error);
        }
    };
    getAllMeetings = async (req, res, next) => {
        try {
            const meetings = await this.meetingService.getAllMeetings();
            res.status(200).json({
                success: true,
                data: meetings
            });
        }
        catch (error) {
            next(error);
        }
    };
    deleteMeeting = async (req, res, next) => {
        try {
            const { id } = req.params;
            const success = await this.meetingService.deleteMeeting(id);
            if (!success) {
                res.status(404).json({
                    success: false,
                    message: 'Meeting not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Meeting deleted successfully'
            });
        }
        catch (error) {
            next(error);
        }
    };
    analyzeMeeting = async (req, res, next) => {
        try {
            const validatedData = meetingValidator_1.AnalyzeMeetingSchema.parse(req.body);
            const analysis = this.meetingService.analyzeMeeting(validatedData.attendees, validatedData.duration, validatedData.agenda, validatedData.scheduledAt);
            res.status(200).json({
                success: true,
                data: analysis
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.MeetingController = MeetingController;
