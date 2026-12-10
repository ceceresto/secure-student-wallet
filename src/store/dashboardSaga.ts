import { call, put, takeLatest } from "redux-saga/effects";
import { DashboardSummary, getDashboardSummary } from "../services/dashboardService";
import {
    fetchSummaryFailure,
    fetchSummaryRequest,
    fetchSummarySuccess,
} from "./dashboardReducer";

function* fetchSummaryWorker() {
  try {
    const data: DashboardSummary = yield call(getDashboardSummary);
    yield put(fetchSummarySuccess(data));
  } catch (e: any) {
    yield put(fetchSummaryFailure(e?.message ?? "Failed to load summary"));
  }
}

export function* dashboardSaga() {
  yield takeLatest(fetchSummaryRequest.type, fetchSummaryWorker);
}