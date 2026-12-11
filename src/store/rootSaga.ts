
import { all } from 'redux-saga/effects';

import watchDashboard from '@/sagas/dashboardSaga';
import watchNative from '@/sagas/nativeSaga';
import watchPreferences from '@/sagas/preferencesSaga';
import watchProfile from '@/sagas/profileSaga';
import { watchAuth } from './authSaga';


export default function* rootSaga() {
  yield all([watchAuth(), watchDashboard(), watchProfile(), watchPreferences(), watchNative()]);
}
