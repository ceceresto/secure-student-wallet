import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import { all } from "redux-saga/effects";
import dashboardReducer from "./dashboardReducer";
import { dashboardSaga } from "./dashboardSaga";

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: { dashboard: dashboardReducer },
  middleware: (getDefault) => getDefault().concat(sagaMiddleware),
});

function* rootSaga() {
  yield all([dashboardSaga()]);
}
sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;