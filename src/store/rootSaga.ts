import { all } from 'redux-saga/effects';

import watchPreferences from '@/sagas/preferencesSaga';
import { watchAuth } from './authSaga';
import { watchDashboard } from './dashboardSaga';

// Every teammate adds their watcher saga to this list, e.g.
//   watchDashboard(), watchProfile(), watchPreferences(), watchNative()
export default function* rootSaga() {
  yield all([watchAuth(), watchDashboard(), watchPreferences()]);
}