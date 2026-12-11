import { PayloadAction } from '@reduxjs/toolkit';
import { router } from 'expo-router';
import { call, put, takeLatest } from 'redux-saga/effects';

import * as authService from '@/services/authService';
import {
  authFailure,
  authSuccess,
  AuthSession,
  biometricLoginRequest,
  checkPinRequest,
  checkPinSuccess,
  forgetPinRequest,
  forgetPinSuccess,
  loginRequest,
  logoutRequest,
  logoutSuccess,
  setupPinRequest,
} from './authSlice';

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Something went wrong. Please try again.';
}

// TEMPORARY: Member 2's navigation guard will take over redirecting
// to /login once it reads isAuthenticated from Redux.
function goToLogin() {
  router.replace('/login');
}

function* checkPinWorker() {
  try {
    const hasPin: boolean = yield call(authService.hasStoredPin);
    yield put(checkPinSuccess(hasPin));
  } catch {
    yield put(checkPinSuccess(false));
  }
}

function* setupPinWorker(action: PayloadAction<string>) {
  try {
    const session: AuthSession = yield call(authService.setupPin, action.payload);
    yield put(authSuccess(session));
  } catch (e) {
    yield put(authFailure(errorMessage(e)));
  }
}

function* loginWorker(action: PayloadAction<string>) {
  try {
    const session: AuthSession = yield call(authService.loginWithPin, action.payload);
    yield put(authSuccess(session));
  } catch (e) {
    yield put(authFailure(errorMessage(e)));
  }
}

function* biometricWorker() {
  try {
    const session: AuthSession = yield call(authService.loginWithBiometrics);
    yield put(authSuccess(session));
  } catch (e) {
    yield put(authFailure(errorMessage(e)));
  }
}

function* logoutWorker() {
  try {
    yield call(authService.logout); // clears the token in SecureStore
  } catch (e) {
    console.warn('Logout: could not clear SecureStore', e);
  }
  yield put(logoutSuccess()); // rootReducer resets all Redux state
  yield call(goToLogin);
}

function* forgetPinWorker() {
  try {
    yield call(authService.forgetPin); // clears PIN + token in SecureStore
  } catch (e) {
    console.warn('Forget PIN: could not clear SecureStore', e);
  }
  yield put(forgetPinSuccess()); // rootReducer resets all Redux state
}

export function* watchAuth() {
  yield takeLatest(checkPinRequest.type, checkPinWorker);
  yield takeLatest(setupPinRequest.type, setupPinWorker);
  yield takeLatest(loginRequest.type, loginWorker);
  yield takeLatest(biometricLoginRequest.type, biometricWorker);
  yield takeLatest(logoutRequest.type, logoutWorker);
  yield takeLatest(forgetPinRequest.type, forgetPinWorker);
}