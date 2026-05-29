# Build Log

## 1. What Was Implemented

### Backend (Express & MongoDB)
- Set up Node/Express backend with TypeScript compiler settings.
- Configured dynamic db connection: connects to `mongodb-memory-server` if no local database is running, ensuring zero-configuration operation out-of-the-box.
- Implemented clean repository pattern, service, controller, request validator, and custom JSON error handling.
- Built evaluation scoring for meeting agenda text based on keyword keyword weight (+15 for high value, -10 for low value).

### Frontend (React & Zustand & TanStack Query)
- Created Vite React app with strict type settings.
- Configured dynamic theme: imports `theme.ts` colors and injects them as CSS variables in the DOM root. Tailwind config maps them to classes (`bg-primary`, `text-success`, etc.).
- Integrated Zustand for local calculator inputs, attendee states, page tab navigation, and selectors.
- Setup TanStack Query for remote HTTP mutations and queries (save log, list history, delete log).
- Created a dashboard with live costing display, inline CRUD attendee editing, duration range, and reactive evaluation feedback.
- Created an analytics display showing total spend, average cost, most expensive session, and total meeting hours.

---

## 2. Trade-offs Made

### Local vs Remote Live Scoring
- **Decision**: Implemented scoring algorithms on both the backend service layer and a frontend calculator utility.
- **Trade-off**: Replicating logic violates DRY (Don't Repeat Yourself) slightly, but it offers a massive benefit: **instant live rendering** on the client side without throttling or firing dozens of network search queries per second as the user types their agenda. The backend remains the final validator when saving.

### Navigation vs Client Router
- **Decision**: Implemented active tabs using simple Zustand state.
- **Trade-off**: A library like React Router would provide browser history navigation (back/forward buttons), but for a simple two-tab calculator it was cleaner to avoid the router package, reducing dependency bloat.

---

## 3. What Would Be Improved with More Time

- **Visual Charts**: Add charts (using Chart.js or Recharts) in the Analytics section to show monthly cost trends or cost distribution per team member.
- **Real-Time WebSockets**: Introduce multiplayer capabilities using Socket.io so multiple team members can view the cost update synchronously on their screens as they add participants.
- **Exporting Options**: Enable downloading meeting summaries and cost analyses as PDF reports or CSV logs.
- **Currency Conversion**: Support automatic exchange rate conversion to view meeting costs in EUR, GBP, or other currencies.

---

## 4. Part C Interpretation

We chose to implement two key options of **Part C**:
1. **Option 1 (Save Completed Meetings)**: We built database structures to archive meeting summaries, including timestamps, final costs, recommendations, and complete attendee details. The history list is displayed in reverse-chronological order.
2. **Option 3 (Cost Analytics Dashboard)**: We built aggregate statistic computation on top of the saved logs to showcase cumulative spend, average cost, max cost, and total accumulated hours.
