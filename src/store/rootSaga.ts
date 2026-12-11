/*
import { all } from 'redux-saga/effects';

import watchDashboard from '@/sagas/dashboardSaga';
import watchNative from '@/sagas/nativeSaga';
import watchPreferences from '@/sagas/preferencesSaga';
import watchProfile from '@/sagas/profileSaga';
import { watchAuth } from './authSaga';
import { watchDashboard } from './dashboardSaga';


export default function* rootSaga() {
  yield all([watchAuth(), watchDashboard(), watchProfile(), watchPreferences(), watchNative()]);
}
*/


import { all } from 'redux-saga/effects';

import watchNative from '@/sagas/nativeSaga';
import watchPreferences from '@/sagas/preferencesSaga';
import watchProfile from '@/sagas/profileSaga';

import { watchAuth } from './authSaga';
import { watchDashboard } from './dashboardSaga';

// ONE name per feature. `all` starts every watcher in parallel.
export default function* rootSaga() {
  yield all([watchAuth(), watchDashboard(), watchProfile(), watchPreferences(), watchNative()]);
}

