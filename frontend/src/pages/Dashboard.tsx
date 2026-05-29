import React, { useState } from 'react';
import { useMeetingStore } from '../store/meetingStore';
import { AddAttendeeForm } from '../components/forms/AddAttendeeForm';
import { AttendeeRow } from '../components/cards/AttendeeRow';
import { RecommendationCard } from '../components/recommendation/RecommendationCard';
import { analyzeMeetingLocal, calculateTimezoneMultiplier } from '../utils/calculator';
import { useCreateMeetingMutation } from '../hooks/useMeetings';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FiClock, FiFileText, FiSave, FiUsers, FiCheckCircle, FiInfo } from 'react-icons/fi';

export const Dashboard: React.FC = () => {
  const attendees = useMeetingStore(state => state.attendees);
  const duration = useMeetingStore(state => state.duration);
  const agenda = useMeetingStore(state => state.agenda);
  const scheduledAt = useMeetingStore(state => state.scheduledAt);
  
  const setDuration = useMeetingStore(state => state.setDuration);
  const setAgenda = useMeetingStore(state => state.setAgenda);
  const setScheduledAt = useMeetingStore(state => state.setScheduledAt);
  const clearStore = useMeetingStore(state => state.clearStore);

  const [saveStatus, setSaveStatus] = useState<{ message: string; isError: boolean } | null>(null);

  const createMeetingMutation = useCreateMeetingMutation();

  const { totalCost, recommendation } = analyzeMeetingLocal(attendees, duration, agenda, scheduledAt);

  const handleSaveMeeting = async () => {
    if (attendees.length === 0) {
      setSaveStatus({ message: 'Cannot save a meeting with 0 attendees.', isError: true });
      return;
    }

    try {
      await createMeetingMutation.mutateAsync({
        attendees,
        duration,
        agenda,
        scheduledAt,
      });
      setSaveStatus({ message: 'Meeting saved successfully to history!', isError: false });
      clearStore();
      setTimeout(() => setSaveStatus(null), 4000);
    } catch (err: any) {
      setSaveStatus({
        message: err.response?.data?.message || 'Failed to save meeting. Make sure the server is running.',
        isError: true,
      });
      setTimeout(() => setSaveStatus(null), 5000);
    }
  };

  const hours = (duration / 60).toFixed(2);
  const hasTimezonePremiums = attendees.some(a => calculateTimezoneMultiplier(scheduledAt, a.timezone || 'UTC') > 1.0);

  const getAgendaBorderColor = () => {
    if (agenda.trim().length === 0) return 'border-gray-300 focus:ring-primary';
    if (recommendation.score >= 70) return 'border-success focus:ring-success';
    if (recommendation.score >= 30) return 'border-warning focus:ring-warning';
    return 'border-danger focus:ring-danger';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Save Notification */}
      {saveStatus && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border transition-all duration-300 animate-bounce ${
            saveStatus.isError ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'
          }`}
        >
          {saveStatus.isError ? <FiInfo className="text-xl shrink-0" /> : <FiCheckCircle className="text-xl shrink-0" />}
          <span className="text-sm font-semibold">{saveStatus.message}</span>
        </div>
      )}

      {/* Hero section */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Meeting Cost Calculator</h1>
        <p className="text-gray-550 mt-1">
          Estimate meeting costs in real-time, normalize currencies, assess timezone schedule premiums, and score agenda detail worth.
        </p>
      </div>

      {/* Grid Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Calculator Settings & Attendees */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Attendees Manager */}
          <Card>
            <div className="flex items-center gap-2 border-b border-gray-150 pb-4 mb-4">
              <FiUsers className="text-primary text-xl" />
              <h2 className="text-lg font-bold text-gray-900">Meeting Attendees</h2>
            </div>
            
            {/* Add Attendee Form */}
            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-150 mb-6">
              <AddAttendeeForm />
            </div>

            {/* Attendees List */}
            <div>
              <div className="flex justify-between items-center text-sm font-semibold text-gray-500 border-b border-gray-150 pb-2 mb-2 px-2">
                <span>Attendee Information</span>
                <span>Actions</span>
              </div>

              {attendees.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <FiUsers className="mx-auto text-3xl mb-2 text-gray-300" />
                  <p className="text-sm">No attendees added yet.</p>
                  <p className="text-xs text-gray-400">Add participants above to start calculating costs.</p>
                </div>
              ) : (
                <div className="max-h-[300px] overflow-y-auto pr-1 space-y-1">
                  {attendees.map(attendee => (
                    <AttendeeRow key={attendee.id} attendee={attendee} />
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Card 2: Duration & Agenda Settings */}
          <Card>
            <div className="flex items-center gap-2 border-b border-gray-150 pb-4 mb-6">
              <FiClock className="text-primary text-xl" />
              <h2 className="text-lg font-bold text-gray-900">Meeting Parameters</h2>
            </div>

            {/* Slider Duration */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-gray-700">Meeting Duration</label>
                <span className="text-sm font-bold text-primary bg-blue-50 px-2.5 py-1 rounded-lg">
                  {duration} minutes ({hours} hours)
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="180"
                step="5"
                value={duration}
                onChange={e => setDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>5m</span>
                <span>60m</span>
                <span>120m</span>
                <span>180m</span>
              </div>
            </div>

            {/* Scheduled Start Time */}
            <div className="mb-6 border-t border-gray-150 pt-5">
              <label htmlFor="scheduledAt" className="block text-sm font-semibold text-gray-750 mb-2">
                Meeting Start Time (Local working hours evaluation)
              </label>
              <input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledAt}
                onChange={e => setScheduledAt(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm text-gray-850 bg-white"
              />
              <p className="text-xs text-gray-400 mt-1.5 leading-normal">
                Off-hours (6 PM - 10 PM, 7 AM - 9 AM local) apply a 1.5x cost multiplier, and night hours (10 PM - 7 AM local) apply a 2.0x multiplier due to overtime & burnout overhead.
              </p>
            </div>

            {/* Agenda Input */}
            <div className="border-t border-gray-150 pt-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                  <FiFileText />
                  Meeting Agenda
                </label>
                <span className={`text-xs ${agenda.length > 200 ? 'text-warning' : 'text-gray-400'}`}>
                  {agenda.length} characters
                </span>
              </div>
              <textarea
                value={agenda}
                onChange={e => setAgenda(e.target.value)}
                placeholder="e.g. Discuss Q3 roadmap and resolve launch blocker items."
                rows={3}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent outline-none transition-all resize-none text-sm text-gray-850 ${getAgendaBorderColor()}`}
              />
              <p className="text-xs text-gray-400 mt-1 leading-normal">
                Scoring system analyzes keywords. Use action words (decision, planning, incident, launch, blocker, urgent) and avoid vague terms (sync, catchup, status, update) to improve ratings.
              </p>
            </div>
          </Card>
        </div>

        {/* Right column - Summary & Analysis */}
        <div className="space-y-6">
          {/* Live Cost Visualizer */}
          <Card className="bg-slate-900 border-0 shadow-lg relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-xl transform translate-x-8 -translate-y-8" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl transform -translate-x-12 translate-y-12" />

            <h3 className="text-slate-400 font-semibold tracking-wide uppercase text-xs">Live Meeting Cost (Base USD)</h3>
            
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-350">
              <span>{attendees.length} {attendees.length === 1 ? 'attendee' : 'attendees'}</span>
            </div>

            <div className="mt-6 border-t border-slate-800/80 pt-4 flex justify-between items-center">
              <span className="text-xs text-slate-400">Normalizes exchange rates & multipliers</span>
              <Button
                onClick={handleSaveMeeting}
                disabled={attendees.length === 0 || createMeetingMutation.isPending}
                variant="primary"
                className="bg-primary hover:bg-opacity-95 shadow-md border-0 py-1.5 px-3.5 text-sm font-semibold rounded-lg"
                loading={createMeetingMutation.isPending}
              >
                <FiSave className="mr-1.5" />
                Save Meeting
              </Button>
            </div>
          </Card>

          {/* Timezone warnings list */}
          {hasTimezonePremiums && (
            <div className="bg-yellow-50/50 border border-yellow-200 rounded-xl p-4 text-yellow-800 text-xs space-y-2 animate-fadeIn">
              <div className="flex items-center gap-1.5 font-bold">
                <FiInfo className="text-sm shrink-0" />
                <span>Timezone Premiums Applied</span>
              </div>
              <div className="space-y-1 font-medium">
                {attendees.map(a => {
                  const mult = calculateTimezoneMultiplier(scheduledAt, a.timezone || 'UTC');
                  if (mult > 1.0) {
                    return (
                      <div key={a.id} className="flex justify-between border-b border-yellow-200/40 pb-1 last:border-b-0 last:pb-0">
                        <span>{a.name} ({a.timezone || 'UTC'})</span>
                        <span className="font-extrabold text-yellow-700 bg-yellow-100 px-1.5 py-0.5 rounded">{mult}x rate</span>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          )}

          {/* Recommendation Card */}
          <RecommendationCard recommendation={recommendation} totalCost={totalCost} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
