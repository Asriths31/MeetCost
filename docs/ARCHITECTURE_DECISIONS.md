# Architecture Decisions

This document details the architectural choices made for the Meeting Cost Calculator.

---

## 1. Zustand (State Management)

### Decision
Use Zustand for managing frontend client-side state: active attendees list, duration slider, agenda text, and navigation tab selections.

### Rationale
- **Minimal Boilerplate**: Unlike Redux, Zustand requires very little setup—no actions, reducers, or context providers are needed.
- **Selector-based Re-renders**: Zustand allows components to select specific sub-slices of state. This prevents unnecessary parent-child re-render chains.
- **Hook Integration**: State is consumed as a standard React hook, which is highly idiomatic.
- **Lightweight**: Zustand has a tiny bundle size (~1.5 KB), keeping the application performant.

---

## 2. TanStack Query (React Query)

### Decision
Use TanStack Query for frontend server-side state synchronization (fetching meetings list, posting new logs, and handling deletions).

### Rationale
- **Cache Management**: Automatically caches meeting logs on the client side, avoiding redundant HTTP GET requests.
- **Declarative States**: Out-of-the-box support for `isLoading`, `isError`, and `isPending` states, ensuring loading skeletons and error banners are easy to build.
- **Mutation Invalidation**: Automatically invalidates the `meetings` cache key upon successful creation or deletion, triggering an immediate and seamless background refetch.

---

## 3. MongoDB & Mongoose

### Decision
Use MongoDB as the backend database, wrapped with the Mongoose ORM.

### Rationale
- **Dynamic Documents**: Meetings contain nested arrays of attendees:
  ```json
  {
    "attendees": [
      { "id": "1", "name": "Alice", "hourlyRate": 100 }
    ]
  }
  ```
  MongoDB stores documents as BSON, which aligns perfectly with this nested structure. A relational SQL schema would require complex joins or a separate junction table.
- **Mongoose Schemas**: Provides strict schema validation on top of MongoDB's schemaless model, ensuring only valid data structures are saved.

---

## 4. Repository Pattern (Backend)

### Decision
Isolate all MongoDB/Mongoose operations inside a `MeetingRepository` class, which is then dependency-injected into the `MeetingService`.

### Rationale
- **Separation of Concerns**: The controllers or service layers do not need to know the database implementation details. They simply call repository methods like `findAll()` or `save()`.
- **Testability**: Mocks can easily replace the repository class in unit tests, avoiding the need to connect to a real database.
- **Flexibility**: If the database needs to change to a SQL database or a third-party API, only the repository code needs to be modified; the service and controller layers remain untouched.

---

## 5. Strict TypeScript & Interfaces

### Decision
Declare detailed interfaces for all request body, response payloads, props, stores, utility parameters, and service layers. No use of the `any` type is allowed.

### Rationale
- **Compile-time Safety**: Finds typos, structural changes, and syntax issues during compile time rather than runtime.
- **Self-Documentation**: Developers can inspect interfaces to see what fields are available, making the code much easier to read and maintain.
- **IDE Autocomplete**: Improves developer experience with complete type hints and inline documentation.
