# 🐛 Known Logical Errors & Fix Queue

## 🚨 Critical Functionality Issues

### 1. Trip Data Not Saving (Persistence)
- **Issue:** The `ItineraryPage.tsx` currently uses hardcoded mock data (`initialStops`, `itineraryData`). Any changes made (like reordering stops) only update the local browser state and are lost on refresh.
- **Fix Required:**
    - Replace mock data with `useEffect` to fetch trip details from `GET /api/trips/:id`.
    - Implement the `saveTrip` function to sync changes to `PUT /api/trips/:id`.
    - Connect the `SortableStopList` `onReorder` event to a backend API call to update order.

### 2. "My Trips" Page is Static
- **Issue:** The `UserTripsPage.tsx` displays hardcoded `tripsData`. It does not show the actual trips created by the logged-in user.
- **Fix Required:**
    - Update `UserTripsPage` to fetch data from `GET /api/trips` using the user's auth token.
    - Map the API response fields to the `EnhancedTripCard` props correctly.

### 3. "Add Destination" Button Inactive
- **Issue:** In `ItineraryPage`, the "+ Add Destination" button has no `onClick` handler.
- **Fix Required:**
    - Create a search modal (using the existing `SearchPage` logic or a new component) to find cities.
    - Implement `POST /api/trips/:id/stops` when a city is selected.

### 4. Broken Navigation/Routing
- **Issue:** Clicking a trip card in `UserTripsPage` calls `onNavigate('itinerary')` but doesn't pass the specific **Trip ID**. The Itinerary page doesn't know *which* trip to load.
- **Fix Required:**
    - Update `onNavigate` to accept parameters (e.g., `onNavigate('itinerary', { tripId: 123 })`).
    - Update `ItineraryPage` to read the `tripId` prop.

---

## ⚠️ UI/UX Logic Gaps

### 5. Placeholder Buttons
- **Impact:** Several buttons are visual only and do nothing when clicked.
- **List:**
    - `ItineraryPage`: "Share", "Download PDF", "Edit".
    - `UserTripsPage`: Quick actions (Eye, Edit, Trash) on the card hover state.
    - `TripMap`: "Expand Map" button toggles local state but might need a better full-screen modal behavior.

### 6. Socket.io Events Not Wired
- **Issue:** The `handleReorder` function in `ItineraryPage` has a comment `// emitStopsReordered(newOrder)`, but the actual `useTripSocket` hook is not being used.
- **Fix Required:**
    - Import `useTripSocket`.
    - Call `emitStopsReordered` inside the `handleReorder` callback.

### 7. Form Submission Handling
- **Issue:** Login/Register forms might not be handling granular error states (e.g., "Email already exists" vs "Server error") gracefully in the UI.

---

## 📝 Implementation Plan for Fixes

1.  **Phase 1: API Integration (High Priority)**
    - [ ] Connect `UserTripsPage` to `GET /api/trips`.
    - [ ] Connect `ItineraryPage` to `GET /api/trips/:id`.
2.  **Phase 2: Interactions**
    - [ ] Implement "Add Destination" modal.
    - [ ] Wire up "Edit" and "Delete" actions on Trip Cards.
3.  **Phase 3: Real-time**
    - [ ] Connect drag-and-drop to Socket.io events.
