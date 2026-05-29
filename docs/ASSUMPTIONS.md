# Meeting Cost Calculator - Assumptions

This document outlines the core business rules, thresholds, and calculations used in the application.

---

## 1. Cost Calculations

- **Formula**: `totalCost = sum(hourlyRates) * (durationMinutes / 60)`
- **Precision**: Calculated in floating point, rounded to the nearest two decimal places (cents) for display.
- **Hourly Rates**: Represent the total cost to the company for the employee per hour, rather than just their base salary (includes overhead, benefits, office space).

---

## 2. Cost Thresholds

We categorize meeting costs into three bands to evaluate if a meeting is "worth it":

- **Low Cost**: Less than **$100.00**.
  - *Rationale*: Typically short syncs between 2-3 engineers or 1-on-1s. Considered cheap enough to proceed with minimal agenda scrutiny.
- **Moderate Cost**: **$100.00** to **$500.00**.
  - *Rationale*: Standard team meetings (e.g. 5-7 people for 45 minutes). scrutiny increases; agenda should be clear.
- **Expensive Cost**: Greater than **$500.00**.
  - *Rationale*: High-level or large-group meetings (e.g., 10+ engineers or executives for an hour). Requires a very high-quality agenda to justify the time.

---

## 3. Agenda Scoring & Analysis

A weighted keyword system analyzes the agenda text. The rating is from `0` to `100` (baseline of `50`), and dynamically depends on the estimated cost of the meeting.

### Cost Penalty
To ensure that expensive meetings are justified by highly detailed agendas, the score is penalized based on the estimated cost:
- **Penalty rate**: A deduction of **1 point** is applied for every **$25.00** of estimated meeting cost.
- **Maximum deduction**: The cost penalty is capped at a maximum of **40 points** (reached at $1000.00 cost).
- **Impact**: An agenda that is rated "Specific" under a low cost might be categorized as "Vague" under a higher cost unless it incorporates more high-value outcome keywords.

### High-Value Keywords (+15 weight each)
Indicate outcome-oriented meetings (decisions, planning, solving blockers):
- `decision`, `planning`, `incident`, `customer`, `launch`, `architecture`, `review`, `production`, `release`, `blocker`,`urgent`

### Low-Value Keywords (-10 weight each)
Indicate passive status reporting, which could be handled asynchronously:
- `sync`, `catchup`, `status`, `update`, `general`, `misc`, `discussion`

### Agenda Quality Classification
- **Specific (High Value)**: Score >= 70
- **Vague (Moderate Value)**: Score 30 - 69
- **Weak (Low Value)**: Score < 30 (Also any agenda containing less than 5 characters is rated 0)

---

## 4. Combined Evaluation Logic (Traffic Lights)

The final recommendation is determined by combining the **Agenda Quality Score** and the **Meeting Cost**:

- **Green Badge (Proceed)**:
  - *Criteria*: Specific Agenda (Score >= 70) AND Low Cost (< $100).
  - *Action*: Proceed with meeting.
- **Red Badge (Rethink)**:
  - *Criteria*: Weak Agenda (Score < 30) AND Expensive Cost (> $500).
  - *Action*: Cancel or move to Slack/Email.
- **Yellow Badge (Optimize)**:
  - *Criteria*: Any other combination (e.g. moderate cost, vague agenda, or expensive meeting with high-quality agenda).
  - *Action*: Consider shortening, reducing attendee lists, or refining the agenda topics.

---

## 5. General Assumptions

- **Currency**: default is US Dollars ($).
- **Duration**: Duration is configured in minutes (with a range of 5 to 180 minutes).
- **Time Zone / Timestamps**: Backend saves logs with UTC timestamps. The frontend displays dates in the client's local time zone.
- **No authentication**: Active directory is public-access for the team. Anyone on the network can view and record logs.
