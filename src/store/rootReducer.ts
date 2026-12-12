import { combineReducers, UnknownAction } from '@reduxjs/toolkit';

import preferencesReducer from '@/reducers/preferencesReducer';
import authReducer, { forgetPinSuccess, logoutSuccess } from './authSlice';
import dashboardReducer from './dashboardSlice';

// Every teammate registers their slice here with ONE line, e.g.
//   dashboard: dashboardReducer,   (Member 3)
//   profile: profileReducer,       (Member 4)
//   preferences: preferencesReducer, (Member 5)
//   native: nativeReducer,         (Member 6)
const appReducer = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,
  preferences: preferencesReducer,
});

// On logout (or "Forgot PIN") the whole Redux state is thrown away,
// so the next user never sees the previous user's data.
const rootReducer = (
  state: ReturnType<typeof appReducer> | undefined,
  action: UnknownAction
) => {
  if (logoutSuccess.match(action) || forgetPinSuccess.match(action)) {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

export default rootReducer;