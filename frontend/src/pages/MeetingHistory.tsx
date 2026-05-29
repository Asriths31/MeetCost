import React, { useState } from 'react';
import { useMeetingsQuery, useDeleteMeetingMutation } from '../hooks/useMeetings';
import { Card } from '../components/common/Card';
import {
  FiTrash2,
  FiTrendingUp,
  FiClock,
  FiDollarSign,
  FiAward,
  FiCalendar,
  FiUsers,
  FiInbox,
  FiCheckCircle,
  FiInfo
} from 'react-icons/fi';

export const MeetingHistory: React.FC = () => {
  const { data: meetings, isLoading, isError } = useMeetingsQuery();
  const deleteMutation = useDeleteMeetingMutation();

  const [notification, setNotification] = useState<{ message: string; isError: boolean } | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this meeting from history?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      setNotification({ message: 'Meeting deleted successfully.', isError: false });
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      setNotification({ message: 'Failed to delete meeting.', isError: true });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // Compute analytics stats (Option 3)
  const stats = React.useMemo(() => {
    if (!meetings || meetings.length === 0) {
      return {
        totalSpend: 0,
        averageCost: 0,
        mostExpensive: 0,
        totalHours: 0,
      };
    }

    const totalSpend = meetings.reduce((sum, m) => sum + m.totalCost, 0);
    const averageCost = totalSpend / meetings.length;
    const mostExpensive = Math.max(...meetings.map(m => m.totalCost));
    const totalMinutes = meetings.reduce((sum, m) => sum + m.duration, 0);
    const totalHours = totalMinutes / 60;

    return {
      totalSpend,
      averageCost,
      mostExpensive,
      totalHours,
    };
  }, [meetings]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <svg className="animate-spin h-10 w-10 text-primary mb-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="text-gray-500 font-semibold">Loading meeting history and analytics...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12 max-w-md mx-auto">
        <div className="bg-red-50 text-danger p-4 rounded-xl border border-red-200">
          <p className="font-bold">Failed to load meeting history.</p>
          <p className="text-sm mt-1">Please ensure the backend server is running and database is connected.</p>
        </div>
      </div>
    );
  }

  const badgeStyles = {
    green: 'bg-green-50 border-green-200 text-green-800',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    red: 'bg-red-50 border-red-200 text-red-800',
  };

  const badgeLabels = {
    green: 'Proceed',
    yellow: 'Optimize',
    red: 'Rethink',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border transition-all duration-300 ${
            notification.isError ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'
          }`}
        >
          {notification.isError ? <FiInfo className="text-xl shrink-0" /> : <FiCheckCircle className="text-xl shrink-0" />}
          <span className="text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">History & Analytics</h1>
        <p className="text-gray-500 mt-1">
          Review details of past meetings and track team metrics over time.
        </p>
      </div>

      {/* Analytics Panel (Option 3) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Total Spend */}
        <Card className="border-l-4 border-l-primary flex items-start gap-4">
          <div className="p-3 bg-blue-50 text-primary rounded-xl">
            <FiDollarSign className="text-2xl" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Meeting Spend</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              ${stats.totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </Card>

        {/* Average Meeting Cost */}
        <Card className="border-l-4 border-l-success flex items-start gap-4">
          <div className="p-3 bg-green-50 text-success rounded-xl">
            <FiTrendingUp className="text-2xl" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Average Meeting Cost</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              ${stats.averageCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </Card>

        {/* Most Expensive Meeting */}
        <Card className="border-l-4 border-l-danger flex items-start gap-4">
          <div className="p-3 bg-red-50 text-danger rounded-xl">
            <FiAward className="text-2xl" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Most Expensive Meeting</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              ${stats.mostExpensive.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </Card>

        {/* Total Meeting Hours */}
        <Card className="border-l-4 border-l-warning flex items-start gap-4">
          <div className="p-3 bg-yellow-50 text-warning rounded-xl">
            <FiClock className="text-2xl" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Meeting Hours</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {stats.totalHours.toFixed(1)} hrs
            </p>
          </div>
        </Card>
      </div>

      {/* History Log (Option 1) */}
      <Card>
        <div className="border-b border-gray-150 pb-4 mb-6">
          <h2 className="text-lg font-bold text-gray-900">Meeting Log</h2>
        </div>

        {!meetings || meetings.length === 0 ? (
          <div className="text-center py-16 text-gray-400 animate-pulse">
            <FiInbox className="mx-auto text-5xl mb-4 text-gray-300" />
            <p className="text-lg font-semibold text-gray-500">No meeting logs found</p>
            <p className="text-sm mt-1">Saved meetings will display here in reverse chronological order.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {meetings.map((meeting) => {
              const displayDate = meeting.scheduledAt ? new Date(meeting.scheduledAt) : new Date(meeting.createdAt);
              const meetingDate = displayDate.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div
                  key={meeting._id}
                  className="group relative border border-gray-150 rounded-xl p-5 hover:shadow-md transition-all flex flex-col md:flex-row justify-between gap-6"
                >
                  {/* Left content block */}
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold text-gray-550 flex items-center gap-1.5">
                        <FiCalendar />
                        {meetingDate}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 border text-xs font-semibold rounded-full uppercase tracking-wider ${
                          badgeStyles[meeting.recommendation.label]
                        }`}
                      >
                        {badgeLabels[meeting.recommendation.label]}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-800 text-lg leading-snug">
                        {meeting.agenda || 'No agenda provided'}
                      </h3>
                    </div>

                    {/* Attendees details */}
                    <div className="flex flex-wrap gap-2 pt-1.5">
                      <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                        <FiUsers />
                        {meeting.attendees.length} {meeting.attendees.length === 1 ? 'Attendee' : 'Attendees'}:
                      </span>
                      <p className="text-xs text-gray-600 font-medium">
                        {meeting.attendees.map(a => {
                          const sym = a.currency === 'EUR' ? '€' : a.currency === 'GBP' ? '£' : a.currency === 'JPY' ? '¥' : a.currency === 'CAD' ? 'C$' : '$';
                          const partText = a.participationPercent && a.participationPercent < 100 ? ` [${a.participationPercent}%]` : '';
                          return `${a.name} (${sym}${a.hourlyRate}/hr${partText})`;
                        }).join(', ')}
                      </p>
                    </div>
                  </div>

                  {/* Right cost stats block */}
                  <div className="flex md:flex-col justify-between items-center md:items-end border-t md:border-t-0 border-gray-150 pt-4 md:pt-0 shrink-0 min-w-[140px]">
                    <div className="md:text-right">
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Duration</p>
                      <p className="text-sm font-bold text-gray-700 mt-0.5">{meeting.duration} minutes</p>
                    </div>

                    <div className="md:text-right mt-0 md:mt-auto">
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Meeting Cost</p>
                      <p className="text-xl font-black text-gray-900 mt-0.5">
                        ${meeting.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(meeting._id)}
                      className="md:absolute top-4 right-4 p-2 text-gray-400 hover:text-danger hover:bg-red-50 rounded-lg opacity-100 md:opacity-0 group-hover:opacity-100 transition-all self-end md:self-auto"
                      title="Delete log"
                    >
                      <FiTrash2 className="text-lg" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

export default MeetingHistory;
