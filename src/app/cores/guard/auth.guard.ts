// src/app/cores/guard/auth.guard.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { Store } from '@ngrx/store';

import { AuthState } from '../../pages/authentication/store/auth.state';
import * as AuthSelectors from '../../pages/authentication/store/auth.selector';
import * as AuthActions from '../../pages/authentication/store/auth.action';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private store: Store<{ auth: AuthState }>,
    private readonly router: Router,
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    this.store.dispatch(AuthActions.loadUserFromStorage());

    return this.store.select(AuthSelectors.selectIsAuthenticated).pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated) {
          return true;
        } else {
          return this.router.createUrlTree(['/auth']);
        }
      }),
      tap(result => {
        console.log('🔐 AuthGuard result:', result);
      })
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class GuestGuard implements CanActivate {
  constructor(
    private store: Store<{ auth: AuthState }>,
    private router: Router,
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    this.store.dispatch(AuthActions.loadUserFromStorage());

    return this.store.select(AuthSelectors.selectIsAuthenticated).pipe(
      take(1),
      map(isAuthenticated => {
        if (!isAuthenticated) {
          return true;
        } else {
          return this.router.createUrlTree(['/pokemon']);
        }
      }),
      tap(result => {
        console.log('👤 GuestGuard result:', result);
      })
    );
  }
}