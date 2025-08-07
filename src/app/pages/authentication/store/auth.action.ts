import { createAction, props } from '@ngrx/store';
import { UserData, LoginDto, RegisterDto, AuthResponseData } from '../interfaces/auth.interface';

// Auth Actions
export const loginStart = createAction(
  '[Auth] Login Start',
  props<{ credentials: LoginDto }>()
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ authData: AuthResponseData }>()
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: string }>()
);

export const registerStart = createAction(
  '[Auth] Register Start',
  props<{ userData: RegisterDto }>()
);

export const registerSuccess = createAction(
  '[Auth] Register Success',
  props<{ authData: AuthResponseData }>()
);

export const registerFailure = createAction(
  '[Auth] Register Failure',
  props<{ error: string }>()
);

export const logout = createAction('[Auth] Logout');

export const loadUserFromStorage = createAction(
  '[Auth] Load User From Storage'
);

export const setUser = createAction(
  '[Auth] Set User',
  props<{ user: UserData; token: string }>()
);

export const clearAuthState = createAction('[Auth] Clear Auth State');