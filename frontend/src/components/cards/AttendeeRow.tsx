import React, { useState } from 'react';
import type { Attendee } from '../../types';
import { useMeetingStore, selectRemoveAttendee, selectUpdateAttendee, selectScheduledAt } from '../../store/meetingStore';
import { currencySymbols, exchangeRates, calculateTimezoneMultiplier } from '../../utils/calculator';
import { FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';

interface AttendeeRowProps {
  attendee: Attendee;
}

const timezoneOptions = [
  { value: 'America/New_York', label: 'New York (EST/EDT)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PST/PDT)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'UTC', label: 'UTC' }
];

const currencyOptions = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'JPY', label: 'JPY (¥)' },
  { value: 'CAD', label: 'CAD (C$)' },
  { value: 'INR', label: 'INR (₹)' }
];

export const AttendeeRow: React.FC<AttendeeRowProps> = ({ attendee }) => {
  const removeAttendee = useMeetingStore(selectRemoveAttendee);
  const updateAttendee = useMeetingStore(selectUpdateAttendee);
  const scheduledAt = useMeetingStore(selectScheduledAt);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(attendee.name);
  const [editRate, setEditRate] = useState(attendee.hourlyRate.toString());
  const [editCurrency, setEditCurrency] = useState(attendee.currency || 'USD');
  const [editTimezone, setEditTimezone] = useState(attendee.timezone || 'UTC');
  const [editParticipation, setEditParticipation] = useState(attendee.participationPercent || 100);
  
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!editName.trim()) {
      setError('Name is required');
      return;
    }
    const rateNum = parseFloat(editRate);
    if (isNaN(rateNum) || rateNum <= 0) {
      setError('Rate must be positive');
      return;
    }

    updateAttendee(attendee.id, {
      name: editName,
      hourlyRate: rateNum,
      currency: editCurrency,
      timezone: editTimezone,
      participationPercent: editParticipation
    });
    setIsEditing(false);
    setError('');
  };

  const handleCancel = () => {
    setEditName(attendee.name);
    setEditRate(attendee.hourlyRate.toString());
    setEditCurrency(attendee.currency || 'USD');
    setEditTimezone(attendee.timezone || 'UTC');
    setEditParticipation(attendee.participationPercent || 100);
    setIsEditing(false);
    setError('');
  };

  const symbol = currencySymbols[attendee.currency || 'USD'] || '$';
  const currency = attendee.currency || 'USD';
  const rateInLocal = attendee.hourlyRate;
  const rateInUSD = rateInLocal * (exchangeRates[currency] || 1.0);
  const tzMultiplier = calculateTimezoneMultiplier(scheduledAt, attendee.timezone || 'UTC');
  const premiumRateInUSD = rateInUSD * tzMultiplier;

  if (isEditing) {
    return (
      <div className="flex flex-col border border-primary p-4 rounded-xl bg-blue-50/10 space-y-3">
        {/* Name and Rate Inputs */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <input
            type="text"
            className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm transition-all"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Name"
          />
          <div className="flex items-center gap-2">
            <span className="text-gray-500 text-sm">{currencySymbols[editCurrency] || '$'}</span>
            <input
              type="number"
              className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm transition-all"
              value={editRate}
              onChange={(e) => setEditRate(e.target.value)}
              placeholder="Rate"
              min="1"
              step="any"
            />
            <span className="text-gray-500 text-xs">/hr</span>
          </div>
        </div>

        {/* Currency, Timezone & Participation Selector */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Currency */}
          <div className="flex-1 min-w-[100px]">
            <select
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs outline-none bg-white text-gray-750"
              value={editCurrency}
              onChange={(e) => setEditCurrency(e.target.value)}
            >
              {currencyOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>

          {/* Timezone */}
          <div className="flex-1 min-w-[120px]">
            <select
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs outline-none bg-white text-gray-750"
              value={editTimezone}
              onChange={(e) => setEditTimezone(e.target.value)}
            >
              {timezoneOptions.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          {/* Participation percentage */}
          <div className="flex items-center gap-2 min-w-[130px]">
            <span className="text-xs text-gray-500 font-semibold uppercase">Participation:</span>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              className="w-20 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
              value={editParticipation}
              onChange={(e) => setEditParticipation(parseInt(e.target.value))}
            />
            <span className="text-xs font-bold text-gray-700 w-8">{editParticipation}%</span>
          </div>

          {/* Edit Actions */}
          <div className="flex gap-1 ml-auto shrink-0">
            <button
              onClick={handleSave}
              className="p-1.5 text-success hover:bg-success/10 rounded-lg transition-colors"
              title="Save"
            >
              <FiCheck className="text-base" />
            </button>
            <button
              onClick={handleCancel}
              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              title="Cancel"
            >
              <FiX className="text-base" />
            </button>
          </div>
        </div>
        {error && <p className="text-xs text-danger font-medium">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-b-0 hover:bg-gray-50/50 px-2 rounded-lg transition-all">
      <div>
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-gray-800 text-sm sm:text-base">{attendee.name}</h4>
          {attendee.participationPercent && attendee.participationPercent < 100 && (
            <span className="bg-yellow-50 text-warning text-[10px] font-bold px-1.5 py-0.5 rounded border border-yellow-100">
              {attendee.participationPercent}% Part-Time
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-550 mt-1.5 font-medium animate-fadeIn">
          <span>Local: {symbol}{attendee.hourlyRate}/hr ({attendee.currency || 'USD'})</span>
          <span className="text-gray-300">•</span>
          <span>Base: ${rateInUSD.toFixed(2)}/hr (USD)</span>
          {tzMultiplier > 1.0 && (
            <>
              <span className="text-gray-350">•</span>
              <span className="text-yellow-755 bg-yellow-100 px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide">
                Premium: ${premiumRateInUSD.toFixed(2)}/hr ({tzMultiplier}x)
              </span>
            </>
          )}
          <span className="text-gray-300">•</span>
          <span>Timezone: {attendee.timezone || 'UTC'}</span>
          {attendee.participationPercent && attendee.participationPercent < 100 && (
            <>
              <span className="text-gray-350">•</span>
              <span>Joins: {attendee.participationPercent}%</span>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => setIsEditing(true)}
          className="p-2 text-gray-400 hover:text-primary hover:bg-blue-50 rounded-lg transition-all"
          title="Edit Attendee"
        >
          <FiEdit2 className="text-base" />
        </button>
        <button
          onClick={() => removeAttendee(attendee.id)}
          className="p-2 text-gray-400 hover:text-danger hover:bg-red-50 rounded-lg transition-all"
          title="Remove Attendee"
        >
          <FiTrash2 className="text-base" />
        </button>
      </div>
    </div>
  );
};

export default AttendeeRow;
