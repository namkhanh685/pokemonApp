import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

// NG-ZORRO imports
import { NzLayoutModule } from 'ng-zorro-antd/layout';

// Layout Components
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NzLayoutModule,
    HeaderComponent,
    FooterComponent
  ],
  templateUrl: './main-layout.component.html',
  styles: [`
    .main-content {
      margin-top: 64px; /* Header height */
      min-height: calc(100vh - 64px);
      display: flex;
      flex-direction: column;
    }

    .content-wrapper {
      flex: 1;
      padding: 24px 0;
    }

    :host ::ng-deep .ant-layout {
      background: #f0f2f5;
    }

    :host ::ng-deep .ant-layout-content {
      background: #f0f2f5;
    }
  `]
})
export class MainLayoutComponent {}
