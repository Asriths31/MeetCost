import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMeetingStore, selectAddAttendee } from '../../store/meetingStore';
import { Button } from '../common/Button';
import { FiUserPlus } from 'react-icons/fi';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  hourlyRate: z.number({ message: 'Hourly rate must be a positive number' }).positive('Hourly rate must be greater than 0'),
  currency: z.string(),
  timezone: z.string(),
  participationPercent: z.number().min(1, 'Min participation is 1%').max(100, 'Max participation is 100%'),
});

type FormData = z.infer<typeof schema>;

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

export const AddAttendeeForm: React.FC = () => {
  const addAttendee = useMeetingStore(selectAddAttendee);
  
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      hourlyRate: '' as unknown as number,
      currency: 'USD',
      timezone: 'UTC',
      participationPercent: 100
    }
  });

  const participationVal = watch('participationPercent', 100);

  const onSubmit = (data: FormData) => {
    addAttendee(data);
    reset({
      name: '',
      hourlyRate: '' as unknown as number,
      currency: 'USD',
      timezone: 'UTC',
      participationPercent: 100
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Name */}
        <div className="lg:col-span-2">
          <label htmlFor="name" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">
            Attendee Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g. John Doe"
            className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all ${
              errors.name ? 'border-danger focus:ring-danger' : 'border-gray-300'
            }`}
            {...register('name')}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-danger font-medium">{errors.name.message}</p>
          )}
        </div>

        {/* Hourly Rate */}
        <div>
          <label htmlFor="hourlyRate" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">
            Local Rate
          </label>
          <input
            id="hourlyRate"
            type="number"
            placeholder="e.g. 75"
            min="1"
            step="any"
            className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all ${
              errors.hourlyRate ? 'border-danger focus:ring-danger' : 'border-gray-300'
            }`}
            {...register('hourlyRate', { valueAsNumber: true })}
          />
          {errors.hourlyRate && (
            <p className="mt-1 text-xs text-danger font-medium">{errors.hourlyRate.message}</p>
          )}
        </div>

        {/* Currency */}
        <div>
          <label htmlFor="currency" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">
            Currency
          </label>
          <select
            id="currency"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white transition-all text-gray-750"
            {...register('currency')}
          >
            {currencyOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Timezone */}
        <div>
          <label htmlFor="timezone" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">
            Timezone
          </label>
          <select
            id="timezone"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white transition-all text-gray-750"
            {...register('timezone')}
          >
            {timezoneOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1 items-end">
        {/* Participation Percent */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="participationPercent" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Participation Rate
            </label>
            <span className="text-sm font-extrabold text-primary bg-blue-50 px-2 py-0.5 rounded">
              {participationVal}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="participationPercent"
              type="range"
              min="10"
              max="100"
              step="5"
              className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
              {...register('participationPercent', { valueAsNumber: true })}
            />
          </div>
          {errors.participationPercent && (
            <p className="mt-1 text-xs text-danger font-medium">{errors.participationPercent.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full flex items-center justify-center gap-2 h-[38px] text-sm font-semibold">
          <FiUserPlus className="text-base" />
          Add Attendee
        </Button>
      </div>
    </form>
  );
};

export default AddAttendeeForm;
