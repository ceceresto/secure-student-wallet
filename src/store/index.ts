<<<<<<< HEAD
import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import { all } from "redux-saga/effects";
import dashboardReducer from "./dashboardReducer";
import { dashboardSaga } from "./dashboardSaga";
=======
import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';

import rootReducer from './rootReducer';
import rootSaga from './rootSaga';
>>>>>>> 1a48f53dab6afcfbc306822f2306165e09ae7a33

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
<<<<<<< HEAD
  reducer: { dashboard: dashboardReducer },
  middleware: (getDefault) => getDefault().concat(sagaMiddleware),
});

function* rootSaga() {
  yield all([dashboardSaga()]);
}
=======
  reducer: rootReducer,
  // Redux Toolkit ships with thunk by default. We use Saga for async work,
  // so thunk is turned off and the saga middleware is added instead.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
});

>>>>>>> 1a48f53dab6afcfbc306822f2306165e09ae7a33
sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;