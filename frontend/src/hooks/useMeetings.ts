import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingApi } from '../api/meetingApi';
import type { CreateMeetingRequest } from '../types';

export function useMeetingsQuery() {
  return useQuery({
    queryKey: ['meetings'],
    queryFn: meetingApi.getMeetings,
  });
}

export function useCreateMeetingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (meetingData: CreateMeetingRequest) => meetingApi.saveMeeting(meetingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
}

export function useDeleteMeetingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meetingApi.deleteMeeting(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
}
