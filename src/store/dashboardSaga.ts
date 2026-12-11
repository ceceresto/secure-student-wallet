import { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeLatest } from 'redux-saga/effects';

import {
  DashboardSummary,
  fetchDashboardSummary,
  saveDashboardSummary,
} from '@/services/dashboardService';
import {
  fetchSummaryRequest,
  fetchSummarySuccess,
  saveSummaryRequest,
  summaryFailure,
} from './dashboardSlice';

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Something went wrong. Please try again.';
}

function* fetchWorker() {
  try {
    const summary: DashboardSummary = yield call(fetchDashboardSummary);
    yield put(fetchSummarySuccess(summary));
  } catch (e) {
    yield put(summaryFailure(errorMessage(e)));
  }
}

function* saveWorker(action: PayloadAction<DashboardSummary>) {
  try {
    yield call(saveDashboardSummary, action.payload);
  } catch (e) {
    yield put(summaryFailure(errorMessage(e)));
  }
}

export function* watchDashboard() {
  yield takeLatest(fetchSummaryRequest.type, fetchWorker);
  // takeLatest: if the user taps +100 quickly, only the final value is saved.
  yield takeLatest(saveSummaryRequest.type, saveWorker);
}