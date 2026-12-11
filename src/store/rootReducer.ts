/*
import { combineReducers, UnknownAction } from '@reduxjs/toolkit';

import dashboardReducer from '@/reducers/dashboardReducer';
import nativeReducer from '@/reducers/nativeReducer';
import preferencesReducer from '@/reducers/preferencesReducer';
import profileReducer from '@/reducers/profileReducer';
import authReducer, { forgetPinSuccess, logoutSuccess } from './authSlice';
import dashboardReducer from './dashboardSlice';


// ONE line per feature. Key name = the name used in useAppSelector((s) => s.<key>)
const appReducer = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,     // Member 3
  profile: profileReducer,         // Member 4
  preferences: preferencesReducer, // Member 5
  native: nativeReducer,           // Member 6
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
*/


import { combineReducers, type UnknownAction } from '@reduxjs/toolkit';

import nativeReducer from '@/reducers/nativeReducer';
import preferencesReducer from '@/reducers/preferencesReducer';
import profileReducer from '@/reducers/profileReducer';

import authReducer, { forgetPinSuccess, logoutSuccess } from './authSlice';
import dashboardReducer from './dashboardSlice';

// ONE line per feature. The key is the name used in useAppSelector((s) => s.<key>).
const appReducer = combineReducers({
  auth: authReducer,               // Leader
  dashboard: dashboardReducer,     // Member 3
  profile: profileReducer,         // Member 4 (an empty stub until their branch merges)
  preferences: preferencesReducer, // Member 5 (an empty stub until their branch merges)
  native: nativeReducer,           // Member 6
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

