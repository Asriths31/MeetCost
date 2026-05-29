import { Meeting, MeetingDocument } from '../models/Meeting';
import { IMeeting } from '../types/meeting';

export class MeetingRepository {
  async save(meetingData: Omit<IMeeting, 'createdAt'>): Promise<MeetingDocument> {
    const meeting = new Meeting(meetingData);
    return await meeting.save();
  }

  async findAll(): Promise<MeetingDocument[]> {
    return await Meeting.find().sort({ createdAt: -1 });
  }

  async findById(id: string): Promise<MeetingDocument | null> {
    return await Meeting.findById(id);
  }

  async delete(id: string): Promise<MeetingDocument | null> {
    return await Meeting.findByIdAndDelete(id);
  }
}
