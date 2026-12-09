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

