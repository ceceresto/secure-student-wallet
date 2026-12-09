import { combineReducers } from '@reduxjs/toolkit';

import dashboardReducer from '@/reducers/dashboardReducer';
import nativeReducer from '@/reducers/nativeReducer';
import preferencesReducer from '@/reducers/preferencesReducer';
import profileReducer from '@/reducers/profileReducer';

// ONE line per feature. Key name = the name used in useAppSelector((s) => s.<key>)
const appReducer = combineReducers({
  app: (state: { ready: boolean } = { ready: true }) => state, // placeholder: Leader removes it when the auth slice is added
  dashboard: dashboardReducer,     // Member 3
  profile: profileReducer,         // Member 4
  preferences: preferencesReducer, // Member 5
  native: nativeReducer,           // Member 6
});

export default appReducer;