import { Router } from 'express';
import { MeetingController } from '../controllers/meetingController';
import { MeetingService } from '../services/meetingService';
import { MeetingRepository } from '../repositories/meetingRepository';

const router = Router();

const meetingRepository = new MeetingRepository();
const meetingService = new MeetingService(meetingRepository);
const meetingController = new MeetingController(meetingService);

router.get('/', meetingController.getAllMeetings);
router.post('/', meetingController.saveMeeting);
router.delete('/:id', meetingController.deleteMeeting);
router.post('/analyze', meetingController.analyzeMeeting);

export default router;
