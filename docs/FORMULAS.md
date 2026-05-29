# Meeting Cost Calculator - Mathematical Formulas & Scenarios

This document explains the mathematical equations and logic used in the **Meeting Cost Calculator** application for converting currencies, evaluating timezone multipliers, scaling part-time attendance, and scoring meeting agendas.

---

## 1. Core Conversion Formulas

### A. Currency Conversion (Normalized to USD)
All attendee rates are converted to US Dollars (USD) using the following baseline exchange rates:

| Currency | Symbol | Exchange Rate (to USD) |
|:---|:---:|:---|
| **USD** | $ | 1.0 |
| **EUR** | € | 1.08 |
| **GBP** | £ | 1.27 |
| **JPY** | ¥ | 0.0064 |
| **CAD** | C$ | 0.73 |
| **INR** | ₹ | 0.012 |

**Formula:**
$$\text{Rate in USD} = \text{Attendee Hourly Rate} \times \text{Exchange Rate}[\text{Currency}]$$

---

### B. Timezone Burnout Multiplier
To account for late-night fatigue and out-of-hours coordination, a multiplier is applied to each attendee's rate based on the scheduled meeting hour in **their local timezone**:

*   **Core Hours** (09:00 - 18:00 local time): Multiplier = $1.0$ (standard rate)
*   **Off-Hours** (07:00 - 09:00 or 18:00 - 22:00 local time): Multiplier = $1.5$ (1.5x cost)
*   **Night Hours** (22:00 - 07:00 local time): Multiplier = $2.0$ (Double cost)

**Formula:**
$$\text{Hour}_{\text{Local}} = \text{Hour component of Scheduled Time in Attendee's Timezone}$$
$$\text{Timezone Multiplier} = \begin{cases} 
2.0 & \text{if } \text{Hour}_{\text{Local}} \ge 22 \text{ or } \text{Hour}_{\text{Local}} < 7 \\
1.5 & \text{if } 18 \le \text{Hour}_{\text{Local}} < 22 \text{ or } 7 \le \text{Hour}_{\text{Local}} < 9 \\
1.0 & \text{otherwise}
\end{cases}$$

---

### C. Part-Time & Participation Scaling
If an attendee is part-time or only required to join for a fraction of the meeting, their cost is scaled down proportionally by their participation percentage.

**Formula:**
$$\text{Participation Factor} = \frac{\text{ParticipationPercent}}{100}$$

---

## 2. Total Cost Formula

The final estimated cost for a single attendee is calculated as:

$$\text{Attendee Cost} = (\text{Rate}_{\text{Local}} \times \text{Exchange Rate}) \times \text{Timezone Multiplier} \times \frac{\text{ParticipationPercent}}{100} \times \frac{\text{Duration (minutes)}}{60}$$

The total cost of the meeting is the sum of all individual attendee costs:

$$\text{Total Cost} = \sum_{a \in \text{Attendees}} \text{Attendee Cost}_{a}$$

---

## 3. Agenda Quality Score and Recommendation Formula

The agenda quality rating starts with a baseline score of $50$ and is adjusted based on keywords and total cost.

### A. Agenda Length Check
If the trimmed agenda text length is less than 5 characters:
$$\text{Score} = 0$$

### B. Scoring Adjustments
For agendas $\ge 5$ characters, keywords are scanned case-insensitively as whole words:
*   **High-Value Keywords (+15 points per match):** `decision`, `planning`, `incident`, `customer`, `launch`, `architecture`, `review`, `production`, `release`, `blocker`, `urgent`
*   **Low-Value Keywords (-10 points per match):** `sync`, `catchup`, `status`, `update`, `general`, `misc`, `discussion`

### C. Cost Penalty
To discourage holding highly expensive meetings with thin descriptions, a point penalty is applied:
*   Deduct **1 point** for every **$25** of estimated total meeting cost (capped at a maximum deduction of **40 points**).
$$\text{Cost Penalty} = \min\left(40, \lfloor\frac{\text{Total Cost}}{25}\rfloor\right)$$

### D. Final Score Clamping
$$\text{Raw Score} = 50 + (15 \times \text{High-Value Matches}) - (10 \times \text{Low-Value Matches}) - \text{Cost Penalty}$$
$$\text{Score} = \max\left(0, \min\left(100, \text{Raw Score}\right)\right)$$

### E. Evaluation Categories
*   **Proceed (Green):** $\text{Score} \ge 70$
*   **Optimize (Yellow):** $30 \le \text{Score} \le 69$
*   **Rethink (Red):** $\text{Score} < 30$

---

## 4. Worked Scenarios

### Scenario A: Standard Meeting (Normal Working Hours)
*   **Duration:** 60 minutes
*   **Attendees:**
    1.  **Product Manager:** $80/hr USD, New York timezone (local time 2:00 PM), 100% participation.
*   **Calculations:**
    *   PM Rate in USD = $\$80 \times 1.0 = \$80/\text{hr}$
    *   Timezone Multiplier = $1.0$ (since 2:00 PM is standard working hours)
    *   Participation Factor = $\frac{100}{100} = 1.0$
    *   Cost = $\$80 \times 1.0 \times 1.0 \times \frac{60}{60} = \$80.00$

---

### Scenario B: Multi-Currency, Part-Time & Timezone Premium
*   **Duration:** 45 minutes
*   **Scheduled Time:** 12:30 PM (noon) Indian Standard Time (IST)
*   **Attendees:**
    1.  **Engineer A (Part-Time & Indian Rupee):** Hourly rate of ₹1,000 INR, Mumbai timezone (IST), 50% participation.
    2.  **Lead Architect (Euro currency):** Hourly rate of €120 EUR, London timezone (BST = GMT+1), 100% participation.

*   **Step 1: Calculate local time for each attendee**
    *   **Engineer A:** Scheduled at 12:30 PM IST. Local time is **12:30 PM** (Core hours, multiplier = **1.0**).
    *   **Lead Architect:** London is 4.5 hours behind IST. Local time is **8:00 AM** (Off-hours, multiplier = **1.5**).

*   **Step 2: Convert rates to USD**
    *   **Engineer A:** ₹$1,000 \times 0.012 = \$12.00/\text{hr}$
    *   **Lead Architect:** €$120 \times 1.08 = \$129.60/\text{hr}$

*   **Step 3: Calculate individual attendee costs**
    *   **Engineer A Cost:**
        $$\text{Cost} = \$12.00 \text{ (USD rate)} \times 1.0 \text{ (TZ)} \times 0.5 \text{ (part-time)} \times \frac{45}{60} \text{ (duration)} = \$4.50$$
    *   **Lead Architect Cost:**
        $$\text{Cost} = \$129.60 \text{ (USD rate)} \times 1.5 \text{ (TZ)} \times 1.0 \text{ (full-time)} \times \frac{45}{60} \text{ (duration)} = \$145.80$$

*   **Step 4: Sum the total cost**
    $$\text{Total Cost} = \$4.50 + \$145.80 = \$150.30$$
