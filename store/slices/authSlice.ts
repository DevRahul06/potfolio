// store/slices/authSlice.ts
//
// Auth slice stores ONLY isAuthenticated + user.
// All API calls go through RTK Query in portfolioApi.
//
// We use extraReducers + matchFulfilled / matchRejected to react
// to RTK Query results and keep auth state in sync — no duplicate fetches.

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User } from "@/types";
import { portfolioApi } from "@/store/api/portfolioApi";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";

const initialState: AuthState = {
  user:            null,
  isAuthenticated: false,
  loading:         false,
  error:           null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => { state.error = null; },
    // Manual override if needed (e.g. SSR pre-fill)
    setUser: (state, action: PayloadAction<User>) => {
      state.user            = action.payload;
      state.isAuthenticated = true;
    },
  },

  extraReducers: (builder) => {
    // ─── Login ──────────────────────────────────────────────────
    builder.addMatcher(portfolioApi.endpoints.login.matchPending, (state) => {
      state.loading = true;
      state.error   = null;
    });
    builder.addMatcher(portfolioApi.endpoints.login.matchFulfilled, (state, action) => {
      state.loading         = false;
      state.isAuthenticated = true;
      state.user            = action.payload.user;
      state.error           = null;
    });
    builder.addMatcher(portfolioApi.endpoints.login.matchRejected, (state, action) => {
      state.loading = false;
      state.error   = getApiErrorMessage(action.payload, "Login failed");
    });

    // ─── Verify session (getAuthUser) ────────────────────────────
    builder.addMatcher(portfolioApi.endpoints.getAuthUser.matchFulfilled, (state, action) => {
      state.isAuthenticated = true;
      state.user            = action.payload.user;
    });
    builder.addMatcher(portfolioApi.endpoints.getAuthUser.matchRejected, (state) => {
      state.isAuthenticated = false;
      state.user            = null;
    });

    // ─── Logout ─────────────────────────────────────────────────
    builder.addMatcher(portfolioApi.endpoints.logout.matchFulfilled, (state) => {
      state.isAuthenticated = false;
      state.user            = null;
    });

    // ─── Profile update ─────────────────────────────────────────
    builder.addMatcher(portfolioApi.endpoints.updateProfile.matchFulfilled, (state, action) => {
      state.user = action.payload.user;
    });
  },
});

export const { clearAuthError, setUser } = authSlice.actions;
export default authSlice.reducer;
