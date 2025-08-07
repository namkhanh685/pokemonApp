// src/app/pages/authentication/store/auth.reducer.ts
import { createReducer, on } from '@ngrx/store';
import { AuthState, initialAuthState } from './auth.state';
import * as AuthActions from './auth.action';

export const authReducer = createReducer(
  initialAuthState,

  // Login
  on(AuthActions.loginStart, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AuthActions.loginSuccess, (state, { authData }) => ({
    ...state,
    user: authData.user,
    token: authData.tokens.accessToken,
    loading: false,
    error: null,
    isAuthenticated: true,
  })),

  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    isAuthenticated: false,
  })),

  // Register
  on(AuthActions.registerStart, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AuthActions.registerSuccess, (state, { authData }) => ({
    ...state,
    user: authData.user,
    token: authData.tokens.accessToken,
    loading: false,
    error: null,
    isAuthenticated: true,
  })),

  on(AuthActions.registerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    isAuthenticated: false,
  })),

  // Set user from storage
  on(AuthActions.setUser, (state, { user, token }) => ({
    ...state,
    user,
    token,
    isAuthenticated: true,
    loading: false,
    error: null,
  })),

  // Logout
  on(AuthActions.logout, () => ({
    ...initialAuthState,
  })),

  on(AuthActions.clearAuthState, () => ({
    ...initialAuthState,
  }))
);