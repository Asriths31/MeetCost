"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeetingRepository = void 0;
const Meeting_1 = require("../models/Meeting");
class MeetingRepository {
    async save(meetingData) {
        const meeting = new Meeting_1.Meeting(meetingData);
        return await meeting.save();
    }
    async findAll() {
        return await Meeting_1.Meeting.find().sort({ createdAt: -1 });
    }
    async findById(id) {
        return await Meeting_1.Meeting.findById(id);
    }
    async delete(id) {
        return await Meeting_1.Meeting.findByIdAndDelete(id);
    }
}
exports.MeetingRepository = MeetingRepository;
