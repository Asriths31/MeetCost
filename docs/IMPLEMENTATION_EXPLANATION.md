# Implementation Explanation

This document provides a detailed breakdown of the codebase, APIs, state management, and validation structures.

---

## 1. Components Overview

### Common UI Components
- **[Button](file:///d:/recat/MeetCostCal/frontend/src/components/common/Button.tsx)**: Standardized button with sizes (`sm`, `md`, `lg`), states (`disabled`, `loading`), and color modes (`primary`, `secondary`, `success`, `danger`).
- **[Card](file:///d:/recat/MeetCostCal/frontend/src/components/common/Card.tsx)**: Simple card container with standard rounded borders, padding, and subtle elevations.

### Layouts
- **[Navbar](file:///d:/recat/MeetCostCal/frontend/src/components/layouts/Navbar.tsx)**: Navigation header that triggers the active page switcher in Zustand.

### Pages
- **[Dashboard](file:///d:/recat/MeetCostCal/frontend/src/pages/Dashboard.tsx)**: Contains the interactive inputs:
  - Big cost indicator card.
  - Form to add attendees.
  - Interactive rows to view/edit attendees inline.
  - Duration range slider.
  - Agenda textarea with keyword feedback notes.
- **[MeetingHistory](file:///d:/recat/MeetCostCal/frontend/src/pages/MeetingHistory.tsx)**: Renders the statistics cards at the top (Option 3) and a list of archived meetings at the bottom (Option 1).
- **[NotFound](file:///d:/recat/MeetCostCal/frontend/src/pages/NotFound.tsx)**: Fallback view for missing navigation tabs.

### Cards & Forms
- **[AddAttendeeForm](file:///d:/recat/MeetCostCal/frontend/src/components/forms/AddAttendeeForm.tsx)**: Simple form utilizing React Hook Form & Zod to ensure names are present and hourly rates are valid positive numbers.
- **[AttendeeRow](file:///d:/recat/MeetCostCal/frontend/src/components/cards/AttendeeRow.tsx)**: Attendee row supporting inline edit mode with local state inputs and save/cancel buttons.
- **[RecommendationCard](file:///d:/recat/MeetCostCal/frontend/src/components/recommendation/RecommendationCard.tsx)**: Renders the recommendation outcome (green, yellow, or red) and maps the score to an interactive progress bar.

---

## 2. API Endpoints

The backend Express server exposes a standard REST API under the `/api/meetings` base route:

### 1. `GET /api/meetings`
- **Description**: Returns all archived meeting logs from the database, sorted by creation date (newest first).
- **Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "...",
        "attendees": [ ... ],
        "duration": 45,
        "agenda": "...",
        "totalCost": 120.50,
        "recommendation": { "score": 85, "label": "green", "text": "..." },
        "createdAt": "..."
      }
    ]
  }
  ```

### 2. `POST /api/meetings`
- **Description**: Evaluates and saves a new meeting log to the database.
- **Request Body**:
  ```json
  {
    "attendees": [ { "id": "...", "name": "...", "hourlyRate": 100 } ],
    "duration": 60,
    "agenda": "Launch roadmap review"
  }
  ```
- **Response**: The complete saved `Meeting` document (including total cost and computed recommendation) with code `201 Created`.

### 3. `DELETE /api/meetings/:id`
- **Description**: Removes a meeting log from the database by its ID.
- **Response**: `{ "success": true, "message": "Meeting deleted successfully" }`

### 4. `POST /api/meetings/analyze`
- **Description**: Evaluates the meeting cost and agenda without saving. Used for real-time recommendation updates.
- **Request Body**: Same as creation.
- **Response**: `{ "success": true, "data": { "totalCost": 100, "recommendation": { ... } } }`

---

## 3. State Management Flow (Zustand)

The frontend uses [meetingStore.ts](file:///d:/recat/MeetCostCal/frontend/src/store/meetingStore.ts) to manage local reactive values.
- **Active State**:
  - `attendees`: Array of active participants.
  - `duration`: Meeting length (default 45).
  - `agenda`: Current text value.
  - `activeTab`: Current page visible.
- **Flow**:
  1. Typing in the Add form validates input and triggers `addAttendee()`, appending to the state.
  2. Modifying the range slider updates the `duration` state.
  3. Edits to the agenda update the `agenda` state.
  4. Any update immediately triggers recalculations via the local `analyzeMeetingLocal()` utility, rendering changes instantly.
  5. Saving the meeting invokes the API and triggers `clearStore()`, resetting fields.

---

## 4. Query Flow (TanStack Query)

The frontend uses [useMeetings.ts](file:///d:/recat/MeetCostCal/frontend/src/hooks/useMeetings.ts) to manage remote cache synchronization:
- **`useMeetingsQuery`**: Fetches the remote meetings log on component mount. Caches result.
- **`useCreateMeetingMutation`**: Posts a meeting to the server. On success, it calls `queryClient.invalidateQueries({ queryKey: ['meetings'] })`.
- **`useDeleteMeetingMutation`**: Deletes a log from the server. On success, it invalidates `meetings` cache key.
- **Result**: Upon invalidation, TanStack Query instantly schedules a background GET fetch, ensuring the meeting log and analytics metrics remain synchronized without reloading the page.

---

## 5. Validation Flow (Zod)

Validation is strictly enforced on both the client and server side:

### Client-side
- **Add Attendee Form**: Validates inputs using `AddAttendeeSchema` inside React Hook Form. This prevents empty strings and invalid rates before hitting state.

### Server-side
- **Create Endpoint**: The controller parses inputs using `CreateMeetingSchema` inside the router request loop. Any invalid fields automatically trigger a `400 Bad Request` parsed by the Express `errorHandler`.
