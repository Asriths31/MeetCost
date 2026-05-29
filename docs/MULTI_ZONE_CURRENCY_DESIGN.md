# Multi-Zone, Multi-Currency, and Part-Time Attendee Design

This document details the architectural design and database schema extensions required to scale the **Meeting Cost Calculator** to support:
1. **Part-Time Employees** (partial attendance and schedule constraints)
2. **Different Timezones** (off-hours cost multipliers and scheduling checks)
3. **Multi-Currency Teams** (live exchange rates and base-currency conversions)

---

## 1. Schema Extensions

To support these features, we would extend the database structures for `Attendee` and `Meeting`.

### Extended Attendee Schema
```typescript
interface Attendee {
  id: string;
  name: string;
  hourlyRate: number;        // Local currency rate
  currency: string;          // ISO currency code, e.g. "EUR", "GBP", "USD"
  timezone: string;          // IANA Timezone, e.g. "Europe/London"
  workingHours: {
    start: string;           // Local time format "HH:MM", e.g. "09:00"
    end: string;             // Local time format "HH:MM", e.g. "13:00" for part-time
  };
  isPartTime: boolean;
}
```

### Extended Meeting Schema
```typescript
interface MeetingAttendee {
  attendeeId: string;
  participationPercent: number; // e.g., 0.50 if they only join for half the meeting
}

interface Meeting {
  _id: string;
  scheduledAt: Date;            // Scheduled UTC timestamp
  duration: number;             // Minutes
  agenda: string;
  attendees: MeetingAttendee[]; // References to attendee configs
  baseCurrency: string;         // System base currency, e.g., "USD"
  exchangeRates: Record<string, number>; // Snapshot of exchange rates at meeting time
}
```

---

## 2. Mathematical Models

### A. Currency Conversion
All hourly rates must be normalized to the organization's `baseCurrency` using active exchange rates before calculating totals:

$$\text{HourlyRate}_{\text{Base}} = \frac{\text{LocalHourlyRate}}{\text{ExchangeRate}[\text{Currency}]}$$

*Example*: If base is USD, and an attendee charges €100/hr (EUR/USD rate is 1.08):
$$\text{HourlyRate}_{\text{Base}} = 100 \times 1.08 = \$108/\text{hr}$$

### B. Timezone & Off-Hours Multiplier
Meetings held outside of standard local working hours (night-time or early morning) incur a higher human cost (fatigue, burnout) and often require overtime pay. We introduce a **Timezone Multiplier**:

- **Core Hours** (09:00 - 18:00 local time): multiplier = `1.0`
- **Off-Hours** (18:00 - 22:00 or 07:00 - 09:00 local time): multiplier = `1.5` (1.5x cost)
- **Night Hours** (22:00 - 07:00 local time): multiplier = `2.0` (Double cost)

### C. Part-Time Partial Attendance
A part-time employee may only join a standup or a specific portion of a long meeting. We scale their rate based on their `participationPercent`:

$$\text{Total Cost} = \sum_{a \in \text{Attendees}} \left( \text{HourlyRate}_{a,\text{Base}} \times \text{Multiplier}_{a} \times \frac{\text{ParticipationPercent}_{a}}{100} \right) \times \frac{\text{Duration}}{60}$$

---

## 3. Implementation Workflow

### 1. Currency Conversion Service
We would add an external Currency Exchange service (e.g. integrating `exchangeratesapi.io` or `openexchangerates.org`) in the backend service layer:
```typescript
export class CurrencyService {
  private cachedRates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79 };
  private lastFetched: Date = new Date();

  async getLatestRates(baseCurrency: string): Promise<Record<string, number>> {
    // Check if cache is older than 24 hours
    if (Date.now() - this.lastFetched.getTime() > 86400000) {
      await this.refreshRates(baseCurrency);
    }
    return this.cachedRates;
  }
}
```

### 2. Timezone Analyzer Utility
A utility using `date-fns-tz` or `luxon` in the backend evaluates local times:
```typescript
import { DateTime } from 'luxon';

export function calculateTimezoneMultiplier(scheduledTime: Date, attendeeTimezone: string): number {
  // Convert UTC scheduled time to attendee's local time
  const localTime = DateTime.fromJSDate(scheduledTime).setZone(attendeeTimezone);
  const hour = localTime.hour;

  if (hour >= 22 || hour < 7) {
    return 2.0; // Night-time premium
  }
  if (hour >= 18 || hour < 9) {
    return 1.5; // Off-hours premium
  }
  return 1.0; // Core working hours
}
```

### 3. Schedule Warnings (Frontend UX)
In the frontend, when scheduling a meeting:
- The system checks if the scheduled slot falls outside the working hours of any attendee.
- If it does, a warning card is displayed:
  > **[WARNING] Off-Hours Conflict**: This meeting is scheduled for 8:00 PM for Alice (London) and 4:00 AM for Bob (Tokyo). The off-hours cost premium of 1.5x and 2.0x has been applied, increasing the estimated cost by $180.00.
