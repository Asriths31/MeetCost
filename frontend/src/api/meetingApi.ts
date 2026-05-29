import api from './axios';
import type { Meeting, CreateMeetingRequest, AnalyzeMeetingRequest, ApiResponse, Recommendation } from '../types';


export const meetingApi = {
  getMeetings: async (): Promise<Meeting[]> => {
    const response = await api.get<ApiResponse<Meeting[]>>('/meetings');
    return response.data.data;
  },

  saveMeeting: async (meetingData: CreateMeetingRequest): Promise<Meeting> => {
    const response = await api.post<ApiResponse<Meeting>>('/meetings', meetingData);
    return response.data.data;
  },

  deleteMeeting: async (id: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/meetings/${id}`);
  },

  analyzeMeeting: async (data: AnalyzeMeetingRequest): Promise<{ totalCost: number; recommendation: Recommendation }> => {
    const response = await api.post<ApiResponse<{ totalCost: number; recommendation: Recommendation }>>('/meetings/analyze', data);
    return response.data.data;
  }
};
