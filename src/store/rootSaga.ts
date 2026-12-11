/* 

import { all } from 'redux-saga/effects';

import watchDashboard from '@/sagas/dashboardSaga';
import watchNative from '@/sagas/nativeSaga';
import watchPreferences from '@/sagas/preferencesSaga';
import watchProfile from '@/sagas/profileSaga';


// Every teammate adds their watcher saga to this list, e.g.
//   watchDashboard(), watchProfile(), watchPreferences(), watchNative()
export default function* rootSaga() {
  yield all([watchDashboard(), watchProfile(), watchPreferences(), 
watchNative()]);
}

*/



import { all, call } from 'redux-saga/effects';

import watchDashboard from '@/sagas/dashboardSaga';
import watchNative from '@/sagas/nativeSaga';
import watchPreferences from '@/sagas/preferencesSaga';
import watchProfile from '@/sagas/profileSaga';
import { ensureTempSession } from '@/services/tempAuth'; // TEMP

// TEMP: gives this device a Supabase session at startup so every member's service can be tested
// before feature/auth-redux merges. The Leader deletes this function and the import when auth lands.
function* bootstrap() {
  try {
    yield call(ensureTempSession);
  } catch (e) {
    console.warn('Temporary sign-in failed:', e instanceof Error ? e.message : e);
  }
}

export default function* rootSaga() {
  yield all([bootstrap(), watchDashboard(), watchProfile(), watchPreferences(), watchNative()]);
}



