import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

// NG-ZORRO imports
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';

import * as AuthActions from '../../../../pages/authentication/store/auth.action';
import * as AuthSelectors from '../../../../pages/authentication/store/auth.selector';
import { UserData } from '../../../../pages/authentication/interfaces/auth.interface';
import { AuthState } from '../../../../pages/authentication/store/auth.state';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzLayoutModule,
    NzMenuModule,
    NzIconModule,
    NzButtonModule,
    NzDropDownModule,
    NzAvatarModule
  ],
  templateUrl: './header.component.html',
  styles: [`
    .header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      height: 64px;
      line-height: 64px;
    }

    .logo:hover {
      transform: scale(1.05);
      transition: transform 0.2s ease;
    }

    .container {
      max-width: 1200px;
    }

    :host ::ng-deep .ant-menu-horizontal {
      border-bottom: none;
    }

    :host ::ng-deep .ant-menu-horizontal > .ant-menu-item-selected {
      border-bottom-color: #1890ff;
    }
  `]
})
export class HeaderComponent implements OnInit {
  currentUser$: Observable<UserData | null>;
  isAuthenticated$: Observable<boolean>;

  constructor(
    private router: Router,
    private store: Store<{ auth: AuthState }>
  ) {
    this.currentUser$ = this.store.select(AuthSelectors.selectCurrentUser);
    this.isAuthenticated$ = this.store.select(AuthSelectors.selectIsAuthenticated);
  }

  ngOnInit(): void {}

  navigateToHome(): void {
    this.router.navigate(['/home']);
  }

  navigateToAuth(): void {
    this.router.navigate(['/auth']);
  }

  viewProfile(): void {
    this.router.navigate(['/profile']);
  }

  viewFavorites(): void {
    this.router.navigate(['/favorites']);
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
