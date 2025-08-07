// src/app/pages/authentication/store/auth.effect.ts
import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { map, catchError, exhaustMap, tap, switchMap } from 'rxjs/operators';
import { NzMessageService } from 'ng-zorro-antd/message';

import * as AuthActions from './auth.action';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private router = inject(Router);
  private message = inject(NzMessageService);
  private authService = inject(AuthService);


  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginStart),
      exhaustMap(({ credentials }) =>
        this.authService.loginApi(credentials).pipe(
          map((response) => {
            if (response.success && response.data) {
              return AuthActions.loginSuccess({ authData: response.data });
            } else {
              return AuthActions.loginFailure({ error: response.message || 'Login failed' });
            }
          }),
          catchError((error) =>
            of(AuthActions.loginFailure({ 
              error: error.message || 'Login failed' 
            }))
          )
        )
      )
    )
  );

  // Register Effect - Effects call service, not component
  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.registerStart),
      exhaustMap(({ userData }) =>
        this.authService.registerApi(userData).pipe( // ✅ Effect calls service
          map((response) => {
            if (response.success && response.data) {
              return AuthActions.registerSuccess({ authData: response.data });
            } else {
              return AuthActions.registerFailure({ error: response.message || 'Registration failed' });
            }
          }),
          catchError((error) =>
            of(AuthActions.registerFailure({ 
              error: error.message || 'Registration failed' 
            }))
          )
        )
      )
    )
  );

  // Success Effects - Handle side effects
  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ authData }) => {
          // Effect uses service to store data
          this.authService.storeAuthData(authData);
          this.message.success('Login successful!');
          this.router.navigate(['/pokemon']);
        })
      ),
    { dispatch: false }
  );

  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerSuccess),
        tap(({ authData }) => {
          // Effect uses service to store data
          this.authService.storeAuthData(authData);
          this.message.success('Registration successful!');
          this.router.navigate(['/pokemon']);
        })
      ),
    { dispatch: false }
  );

  // Failure Effect
  authFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginFailure, AuthActions.registerFailure),
        tap(({ error }) => {
          this.message.error(error);
        })
      ),
    { dispatch: false }
  );

  // Logout Effect
  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => {
          this.authService.clearAuthData(); // ✅ Effect calls service
          this.router.navigate(['/auth']);
          this.message.info('You have been logged out');
        })
      ),
    { dispatch: false }
  );

  // Load from storage Effect
  loadUserFromStorage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loadUserFromStorage),
      map(() => {
        const authData = this.authService.getStoredAuthData(); // ✅ Effect calls service
        
        if (authData.token && authData.user) {
          return AuthActions.setUser({ user: authData.user, token: authData.token });
        } else {
          return AuthActions.clearAuthState();
        }
      })
    )
  );
}