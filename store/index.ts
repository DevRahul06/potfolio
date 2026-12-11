// store/index.ts
//
// Store setup:
//  - RTK Query handles all data caching (in-memory, per session)
//  - redux-persist saves ONLY auth state to localStorage
//    so the user stays logged in across browser refreshes
//    without re-validating on every page load unnecessarily.
//
// Why not persist RTK Query cache?
//   RTK Query cache is intentionally session-scoped. Data from your
//   backend is fetched fresh per session. Auth (cookie) is the thing
//   that needs to survive refreshes so the UI knows to render the
//   admin layout instead of the login page.

import { configureStore, combineReducers } from "@reduxjs/toolkit";

import { portfolioApi } from "./api/portfolioApi";
import authReducer from "./slices/authSlice";

const rootReducer = combineReducers({
  auth:                       authReducer,
  [portfolioApi.reducerPath]: portfolioApi.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(portfolioApi.middleware),
});

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
