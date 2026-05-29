import { Request, Response, NextFunction } from 'express';
import { MeetingService } from '../services/meetingService';
import { CreateMeetingSchema, AnalyzeMeetingSchema } from '../validators/meetingValidator';

export class MeetingController {
  private meetingService: MeetingService;

  constructor(meetingService: MeetingService) {
    this.meetingService = meetingService;
  }

  saveMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = CreateMeetingSchema.parse(req.body);
      const scheduledAtDate = validatedData.scheduledAt ? new Date(validatedData.scheduledAt) : undefined;
      const meeting = await this.meetingService.saveMeeting({
        ...validatedData,
        scheduledAt: scheduledAtDate
      });
      res.status(201).json({
        success: true,
        data: meeting
      });
    } catch (error) {
      next(error);
    }
  };

  getAllMeetings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const meetings = await this.meetingService.getAllMeetings();
      res.status(200).json({
        success: true,
        data: meetings
      });
    } catch (error) {
      next(error);
    }
  };

  deleteMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
    } catch (error) {
      next(error);
    }
  };

  analyzeMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = AnalyzeMeetingSchema.parse(req.body);
      const analysis = this.meetingService.analyzeMeeting(
        validatedData.attendees,
        validatedData.duration,
        validatedData.agenda,
        validatedData.scheduledAt
      );
      res.status(200).json({
        success: true,
        data: analysis
      });
    } catch (error) {
      next(error);
    }
  };
}
