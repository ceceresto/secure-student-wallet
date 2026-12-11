import { call, put, takeLatest } from 'redux-saga/effects';
import {
  ProfileData,
  saveProfile as cacheProfile,
  deleteProfile as clearCachedProfile,
  getProfile as getCachedProfile,
} from '../business/profileStorage';
import {
  DELETE_PROFILE_REQUEST,
  FETCH_PROFILE_REQUEST,
  SAVE_PROFILE_REQUEST,
  deleteProfileFailure,
  deleteProfileSuccess,
  fetchProfileFailure,
  fetchProfileSuccess,
  saveProfileFailure,
  saveProfileRequest,
  saveProfileSuccess,
} from '../reducers/profileReducer';
import { deleteProfileRemote, fetchProfileRemote, getUserId, saveProfileRemote } from '../services/profileService';

const messageOf = (e: unknown) => (e as { message?: string })?.message ?? 'Something went wrong';

function* fetchProfileSaga() {
  try {
    const userId: string = yield call(getUserId);
    const profile: ProfileData | null = yield call(fetchProfileRemote, userId);
    if (profile) {
      yield call(cacheProfile, profile); // keep the local cache in sync
    } else {
      yield call(clearCachedProfile);
    }
    yield put(fetchProfileSuccess(profile));
  } catch (e) {
    // Supabase unreachable: fall back to the AsyncStorage cache
    const cached: ProfileData | null = yield call(getCachedProfile);
    if (cached) {
      yield put(fetchProfileSuccess(cached));
    } else {
      yield put(fetchProfileFailure(messageOf(e)));
    }
  }
}

function* saveProfileSaga(action: ReturnType<typeof saveProfileRequest>) {
  try {
    const userId: string = yield call(getUserId);
    const saved: ProfileData = yield call(saveProfileRemote, userId, action.payload);
    yield call(cacheProfile, saved);
    yield put(saveProfileSuccess(saved));
  } catch (e) {
    yield put(saveProfileFailure(messageOf(e)));
  }
}

function* deleteProfileSaga() {
  try {
    const userId: string = yield call(getUserId);
    yield call(deleteProfileRemote, userId);
    yield call(clearCachedProfile);
    yield put(deleteProfileSuccess());
  } catch (e) {
    yield put(deleteProfileFailure(messageOf(e)));
  }
}

export default function* profileSaga() {
  yield takeLatest(FETCH_PROFILE_REQUEST, fetchProfileSaga);
  yield takeLatest(SAVE_PROFILE_REQUEST, saveProfileSaga);
  yield takeLatest(DELETE_PROFILE_REQUEST, deleteProfileSaga);
}
