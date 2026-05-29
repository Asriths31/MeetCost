import { create } from 'zustand';
import type { Attendee } from '../types';

interface MeetingState {
  attendees: Attendee[];
  duration: number;
  agenda: string;
  activeTab: 'dashboard' | 'history';
  scheduledAt: string;
  addAttendee: (attendee: Omit<Attendee, 'id'>) => void;
  removeAttendee: (id: string) => void;
  updateAttendee: (id: string, attendee: Partial<Omit<Attendee, 'id'>>) => void;
  setDuration: (duration: number) => void;
  setAgenda: (agenda: string) => void;
  setActiveTab: (tab: 'dashboard' | 'history') => void;
  setScheduledAt: (scheduledAt: string) => void;
  clearStore: () => void;
}

function getLocalDateTimeString() {
  const tzoffset = (new Date()).getTimezoneOffset() * 60000;
  const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
  return localISOTime;
}

export const useMeetingStore = create<MeetingState>((set) => ({
  attendees: [
    { id: '1', name: 'Product Manager', hourlyRate: 85, currency: 'USD', timezone: 'America/New_York', participationPercent: 100 },
    { id: '2', name: 'Tech Lead', hourlyRate: 90, currency: 'EUR', timezone: 'Europe/London', participationPercent: 100 },
    { id: '3', name: 'Senior Developer (Part-Time)', hourlyRate: 75, currency: 'GBP', timezone: 'Asia/Tokyo', participationPercent: 50 }
  ],
  duration: 45,
  agenda: 'Weekly planning and technical incident review to unblock launch blockers and handle urgent issues.',
  activeTab: 'dashboard',
  scheduledAt: getLocalDateTimeString(),
  addAttendee: (attendee) => set((state) => ({
    attendees: [...state.attendees, { ...attendee, id: Math.random().toString(36).substring(2, 9) }]
  })),
  removeAttendee: (id) => set((state) => ({
    attendees: state.attendees.filter((a) => a.id !== id)
  })),
  updateAttendee: (id, updatedFields) => set((state) => ({
    attendees: state.attendees.map((a) => a.id === id ? { ...a, ...updatedFields } : a)
  })),
  setDuration: (duration) => set({ duration }),
  setAgenda: (agenda) => set({ agenda }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setScheduledAt: (scheduledAt) => set({ scheduledAt }),
  clearStore: () => set({ attendees: [], duration: 30, agenda: '', activeTab: 'dashboard', scheduledAt: getLocalDateTimeString() })
}));

// Selectors
export const selectAttendees = (state: MeetingState) => state.attendees;
export const selectDuration = (state: MeetingState) => state.duration;
export const selectAgenda = (state: MeetingState) => state.agenda;
export const selectAddAttendee = (state: MeetingState) => state.addAttendee;
export const selectRemoveAttendee = (state: MeetingState) => state.removeAttendee;
export const selectUpdateAttendee = (state: MeetingState) => state.updateAttendee;
export const selectSetDuration = (state: MeetingState) => state.setDuration;
export const selectSetAgenda = (state: MeetingState) => state.setAgenda;
export const selectClearStore = (state: MeetingState) => state.clearStore;
export const selectActiveTab = (state: MeetingState) => state.activeTab;
export const selectSetActiveTab = (state: MeetingState) => state.setActiveTab;
export const selectScheduledAt = (state: MeetingState) => state.scheduledAt;
export const selectSetScheduledAt = (state: MeetingState) => state.setScheduledAt;
