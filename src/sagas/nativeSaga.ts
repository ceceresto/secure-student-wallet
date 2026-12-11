import type { PayloadAction } from '@reduxjs/toolkit';
import { call, delay, put, race, select, takeEvery, takeLatest } from 'redux-saga/effects';

import { saveProfile as cacheProfile } from '@/business/profileStorage'; // AsyncStorage cache the Profile tab reads
import { isAllowed, isRecentDuplicate, REQUIRED_LEVEL, type SecurityLevel } from '@/business/scanRules';
import { nativeActions } from '@/reducers/nativeReducer';
import {
    fetchScanLogs,
    insertScanLog,
    removeAllScanLogs,
    saveImportedProfile,
    type NewScanLog,
    type ScanLog,
} from '@/services/scanLogService';
import type { RootState } from '@/store'; // type-only: avoids a circular import
import { errorMessage } from '@/utils/errorMessage';

function* fetchHistoryWorker() {
  try {
    const logs: ScanLog[] = yield call(fetchScanLogs);
    yield put(nativeActions.fetchHistorySucceeded(logs));
  } catch (e) {
    yield put(nativeActions.fetchHistoryFailed(errorMessage(e)));
  }
}

// The saga ORCHESTRATES, the business layer DECIDES, the services SAVE
function* saveScanWorker(action: PayloadAction<NewScanLog>) {
  try {
    const entry = action.payload;

    // 1) Security rule (ready for security levels)
    const userLevel: SecurityLevel = 'standard'; // TODO security levels: select it from the auth slice
    if (!isAllowed(userLevel, REQUIRED_LEVEL[entry.kind])) {
      yield put(nativeActions.saveScanFailed('Your security level is too low for this action.'));
      return;
    }

    // 2) Business rule: the same code again within 60 seconds is ignored
    const history: ScanLog[] = yield select((s: RootState) => s.native.history);
    if (entry.code && isRecentDuplicate(history, entry.code)) {
      yield put(nativeActions.saveScanFailed('You already scanned this code a moment ago.'));
      return;
    }

    // 3) Profile import: Supabase is the truth, AsyncStorage is the cache the Profile tab reads
    if (entry.kind === 'profile_import' && entry.profile) {
      yield call(saveImportedProfile, entry.profile);
      yield call(cacheProfile, entry.profile);
    }

    // 4) Save the scan to Supabase, but never wait forever:
    //    race = whichever finishes first wins (the save, or a 10 second timer)
    const result: { saved?: ScanLog; timedOut?: true } = yield race({
      saved: call(insertScanLog, { ...entry, securityLevel: userLevel }),
      timedOut: delay(10000, true),
    });
    if (!result.saved) {
      yield put(nativeActions.saveScanFailed('Saving took too long. Check your connection.'));
      yield put(nativeActions.fetchHistoryRequested()); // the row may still have been saved: reload the truth
      return;
    }
    yield put(nativeActions.saveScanSucceeded(result.saved));
  } catch (e) {
    yield put(nativeActions.saveScanFailed(errorMessage(e, 'Could not save the scan.')));
  }
}

function* clearHistoryWorker() {
  try {
    yield call(removeAllScanLogs);
    yield put(nativeActions.clearHistorySucceeded());
  } catch (e) {
    yield put(nativeActions.clearHistoryFailed(errorMessage(e)));
  }
}

export default function* watchNative() {
  yield takeLatest(nativeActions.fetchHistoryRequested.type, fetchHistoryWorker);
  yield takeEvery(nativeActions.saveScanRequested.type, saveScanWorker);
  yield takeEvery(nativeActions.clearHistoryRequested.type, clearHistoryWorker);
}






/* !! SKIP THIS PART OF THE CODE CUZ ITS OLDDDDD !!

import type { PayloadAction } from '@reduxjs/toolkit';
import { call, delay, put, race, select, takeEvery, takeLatest } from 'redux-saga/effects';

import { isAllowed, isRecentDuplicate, REQUIRED_LEVEL, type SecurityLevel } from '@/business/scanRules';
import { nativeActions } from '@/reducers/nativeReducer';
import { fetchScanLogs, insertScanLog, removeAllScanLogs, type NewScanLog, type ScanLog } from '@/services/scanLogService';
import type { RootState } from '@/store'; // type-only: avoids a circular import
import { errorMessage } from '@/utils/errorMessage';


function* fetchHistoryWorker() {
  try {
    const logs: ScanLog[] = yield call(fetchScanLogs);
    yield put(nativeActions.fetchHistorySucceeded(logs));
  } catch (e) {
    yield put(nativeActions.fetchHistoryFailed(errorMessage(e)));
  }
}


function* saveScanWorker(action: PayloadAction<NewScanLog>) {
  try {
    const entry = action.payload;

    // 1) Security rule (ready para IAS security levels)
    const userLevel: SecurityLevel = 'standard'; // TODO security levels: select it from the auth slice
    if (!isAllowed(userLevel, REQUIRED_LEVEL[entry.kind])) {
      yield put(nativeActions.saveScanFailed('Your security level is too low for this action.'));
      return;
    }

    // 2) Business rule: same code again within 60s is ignored
    const history: ScanLog[] = yield select((s: RootState) => s.native.history); // select = read the store
    if (entry.code && isRecentDuplicate(history, entry.code)) {
      yield put(nativeActions.saveScanFailed('You already scanned this code a moment ago.'));
      return;
    }

    // 3) Save to Supabase through the service, but never wait forever:
    //    race = whichever finishes first wins (the save, or a 10 second timer)
    const result: { saved?: ScanLog; timedOut?: true } = yield race({
      saved: call(insertScanLog, { ...entry, securityLevel: userLevel }),
      timedOut: delay(10000, true),
    });
    if (!result.saved) {
      yield put(nativeActions.saveScanFailed('Saving took too long. Check your connection.'));
      yield put(nativeActions.fetchHistoryRequested()); // the row may still have been saved: reload the truth
      return;
    }
    yield put(nativeActions.saveScanSucceeded(result.saved));
  } catch (e) {
    yield put(nativeActions.saveScanFailed(errorMessage(e, 'Could not save the scan.')));
  }
}


function* clearHistoryWorker() {
  try {
    yield call(removeAllScanLogs);
    yield put(nativeActions.clearHistorySucceeded());
  } catch (e) {
    yield put(nativeActions.clearHistoryFailed(errorMessage(e)));
  }
}


export default function* watchNative() {
  yield takeLatest(nativeActions.fetchHistoryRequested.type, fetchHistoryWorker);
  yield takeEvery(nativeActions.saveScanRequested.type, saveScanWorker);
  yield takeEvery(nativeActions.clearHistoryRequested.type, clearHistoryWorker);
}

*/
