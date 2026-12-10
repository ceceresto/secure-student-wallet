import { all } from 'redux-saga/effects';

import { watchAuth } from './authSaga';

// Every teammate adds their watcher saga to this list, e.g.
//   watchDashboard(), watchProfile(), watchPreferences(), watchNative()
export default function* rootSaga() {
  yield all([watchAuth()]);
}