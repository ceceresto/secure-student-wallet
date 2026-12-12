import type { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeEvery, takeLatest } from 'redux-saga/effects';

import { preferencesActions } from '@/reducers/preferencesReducer';
import { fetchPreferences, upsertPreferences, type Preferences } from '@/services/preferencesService';
import { savePreferences } from '@/services/preferencesStorage';

function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === 'string') return e;
  return 'Something went wrong. Please try again.';
}

function* fetchWorker() {
  try {
    const prefs: Preferences | null = yield call(fetchPreferences);
    yield put(preferencesActions.fetchSucceeded(prefs));
    if (prefs) yield call(savePreferences, prefs);
  } catch (e) {
    yield put(preferencesActions.fetchFailed(errorMessage(e)));
  }
}

function* saveWorker(action: PayloadAction<Preferences>) {
  try {
    yield call(savePreferences, action.payload);
    yield call(upsertPreferences, action.payload);
    yield put(preferencesActions.saveSucceeded());
  } catch (e) {
    yield put(preferencesActions.saveFailed(errorMessage(e)));
  }
}

export default function* watchPreferences() {
  yield takeLatest(preferencesActions.fetchRequested.type, fetchWorker);
  yield takeEvery(preferencesActions.saveRequested.type, saveWorker);
}
