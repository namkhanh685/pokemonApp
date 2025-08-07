import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// NG-ZORRO imports
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDividerModule } from 'ng-zorro-antd/divider';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzLayoutModule,
    NzIconModule,
    NzDividerModule
  ],
  templateUrl: './footer.component.html',
  styles: [`
    .footer {
      margin-top: auto;
    }

    .container {
      max-width: 1200px;
    }

    :host ::ng-deep .ant-divider-horizontal {
      margin: 16px 0;
    }
  `]
})
export class FooterComponent {}
