import { combineReducers } from '@reduxjs/toolkit';

// Every teammate registers their slice here with ONE line, e.g.
//   dashboard: dashboardReducer,   (Member 3)
//   profile: profileReducer,       (Member 4)
//   preferences: preferencesReducer, (Member 5)
//   native: nativeReducer,         (Member 6)
const appReducer = combineReducers({
  // Temporary placeholder so combineReducers is not empty.
  // Removed when feature/auth-redux adds the auth slice.
  app: (state: { ready: boolean } = { ready: true }) => state,
});

export default appReducer;