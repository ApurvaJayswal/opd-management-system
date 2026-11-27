import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from './core/auth.service';
import { ThemeService } from './core/theme.service';
import { LoadingService } from './core/loading.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTooltipModule
  ],
  template: `
    <div class="app-layout" [class.no-auth]="!authService.isLoggedIn()">
      <!-- Global Top Progress Bar -->
      <mat-progress-bar
        *ngIf="loadingService.isLoading()"
        mode="indeterminate"
        class="global-progress-bar">
      </mat-progress-bar>

      <!-- App Header Toolbar -->
      <mat-toolbar class="modern-toolbar" *ngIf="authService.isLoggedIn()">
        <div class="brand-section">
          <div class="brand-logo">
            <mat-icon>local_hospital</mat-icon>
          </div>
          <div class="brand-text">
            <span class="brand-title">OPD Care</span>
            <span class="brand-sub">Clinical Portal</span>
          </div>
        </div>

        <span class="spacer"></span>

        <!-- Right Side Tools: Theme Toggle, Profile, Logout -->
        <div class="actions-section">
          <!-- Light / Dark Mode Toggle -->
          <button mat-icon-button (click)="themeService.toggleTheme()" [matTooltip]="themeService.isDarkMode() ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            <mat-icon>{{ themeService.isDarkMode() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>

          <!-- User Badge -->
          <div class="user-chip" *ngIf="authService.currentUser() as user">
            <div class="user-avatar">{{ user.username.substring(0, 1).toUpperCase() }}</div>
            <div class="user-details">
              <span class="user-name">{{ user.fullName || user.username }}</span>
              <span class="user-role">{{ user.role }}</span>
            </div>
          </div>

          <!-- Logout Button -->
          <button mat-icon-button class="logout-btn" (click)="authService.logout()" matTooltip="Sign Out">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-toolbar>

      <!-- Sidenav Container -->
      <mat-sidenav-container class="sidenav-container" *ngIf="authService.isLoggedIn(); else publicView">
        <mat-sidenav mode="side" opened class="modern-sidenav">
          <div class="nav-section-title">CLINICAL WORKSPACE</div>
          <mat-nav-list>
            <a mat-list-item routerLink="/patients" routerLinkActive="active-nav-item"
               *ngIf="authService.hasRole(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])">
              <mat-icon matListItemIcon>people_outline</mat-icon>
              <span matListItemTitle>Patients Directory</span>
            </a>

            <a mat-list-item routerLink="/appointments" routerLinkActive="active-nav-item"
               *ngIf="authService.hasRole(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])">
              <mat-icon matListItemIcon>event_available</mat-icon>
              <span matListItemTitle>Appointments Queue</span>
            </a>

            <a mat-list-item routerLink="/reports" routerLinkActive="active-nav-item"
               *ngIf="authService.hasRole(['ADMIN'])">
              <mat-icon matListItemIcon>insights</mat-icon>
              <span matListItemTitle>Executive Reports</span>
            </a>
          </mat-nav-list>

          <div class="sidenav-footer">
            <div class="system-status">
              <span class="status-indicator"></span>
              <span>All Systems Operational</span>
            </div>
          </div>
        </mat-sidenav>

        <mat-sidenav-content class="content-wrapper">
          <main class="page-content">
            <router-outlet></router-outlet>
          </main>
        </mat-sidenav-content>
      </mat-sidenav-container>

      <!-- Unauthenticated Public View (e.g. Login) -->
      <ng-template #publicView>
        <div class="public-container">
          <router-outlet></router-outlet>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background-color: var(--bg-color);
    }
    .global-progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 9999;
      height: 3px;
    }
    .modern-toolbar {
      background-color: var(--card-bg) !important;
      color: var(--text-main) !important;
      border-bottom: 1px solid var(--border-color);
      height: 64px;
      padding: 0 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
      z-index: 100;
    }
    .brand-section {
      display: flex;
      align-items: center;
      gap: 12px;
      .brand-logo {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        box-shadow: 0 4px 10px rgba(2, 132, 199, 0.3);
      }
      .brand-text {
        display: flex;
        flex-direction: column;
        .brand-title {
          font-weight: 700;
          font-size: 17px;
          letter-spacing: -0.02em;
          color: var(--text-main);
          line-height: 1.1;
        }
        .brand-sub {
          font-size: 11px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
      }
    }
    .actions-section {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .user-chip {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 12px 4px 4px;
      background: var(--bg-color);
      border: 1px solid var(--border-color);
      border-radius: 9999px;
      .user-avatar {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background-color: var(--primary-color);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 13px;
      }
      .user-details {
        display: flex;
        flex-direction: column;
        .user-name {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
          line-height: 1.2;
        }
        .user-role {
          font-size: 10px;
          color: var(--text-muted);
          text-transform: uppercase;
        }
      }
    }
    .sidenav-container {
      flex: 1;
      background-color: var(--bg-color);
    }
    .modern-sidenav {
      width: 260px;
      background-color: var(--card-bg) !important;
      border-right: 1px solid var(--border-color);
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
    }
    .nav-section-title {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-muted);
      letter-spacing: 0.08em;
      padding: 8px 16px 12px;
    }
    mat-nav-list a {
      border-radius: 10px !important;
      margin-bottom: 4px;
      color: var(--text-muted) !important;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
      mat-icon {
        color: var(--text-muted);
      }
      &:hover {
        background-color: var(--primary-light) !important;
        color: var(--primary-color) !important;
        mat-icon { color: var(--primary-color); }
      }
    }
    .active-nav-item {
      background-color: var(--primary-light) !important;
      color: var(--primary-color) !important;
      font-weight: 600 !important;
      mat-icon {
        color: var(--primary-color) !important;
      }
    }
    .sidenav-footer {
      margin-top: auto;
      padding: 16px;
      border-top: 1px solid var(--border-color);
      .system-status {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        color: var(--text-muted);
      }
      .status-indicator {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: #22c55e;
        box-shadow: 0 0 6px rgba(34, 197, 94, 0.6);
      }
    }
    .content-wrapper {
      background-color: var(--bg-color);
      overflow-y: auto;
    }
    .page-content {
      min-height: calc(100vh - 64px);
    }
    .public-container {
      height: 100vh;
      overflow-y: auto;
    }
  `]
})
export class AppComponent {
  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    public loadingService: LoadingService
  ) {}
}
