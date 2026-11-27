import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { filter } from 'rxjs';
import { AuthService } from './core/auth.service';
import { ThemeService } from './core/theme.service';
import { LoadingService } from './core/loading.service';
import { ApiService } from './core/api.service';
import { ToastContainerComponent } from './core/toast-container.component';
import { CommandPaletteComponent } from './core/command-palette.component';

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
    MatTooltipModule,
    MatBadgeModule,
    ToastContainerComponent,
    CommandPaletteComponent
  ],
  template: `
    <div class="app-layout" [class.no-auth]="!authService.isLoggedIn()">
      <!-- Toast Notification Stack -->
      <app-toast-container></app-toast-container>

      <!-- Global Command Palette (Ctrl+K) -->
      <app-command-palette #palette></app-command-palette>

      <!-- Top Indeterminate Progress Bar -->
      <mat-progress-bar
        *ngIf="loadingService.isLoading()"
        mode="indeterminate"
        class="global-progress-bar">
      </mat-progress-bar>

      <!-- Header Toolbar -->
      <mat-toolbar class="header-toolbar" *ngIf="authService.isLoggedIn()">
        <div class="header-left">
          <button mat-icon-button class="mobile-toggle" (click)="sidenav.toggle()" aria-label="Toggle navigation">
            <mat-icon>menu</mat-icon>
          </button>

          <div class="brand-group" routerLink="/patients">
            <div class="brand-icon-box">
              <mat-icon>local_hospital</mat-icon>
            </div>
            <div class="brand-name-group">
              <span class="brand-title">OPD Care</span>
              <span class="brand-badge">PRO SUITE</span>
            </div>
          </div>
        </div>

        <!-- Centered Quick Search / Command Palette Trigger -->
        <button class="cmd-palette-btn" (click)="palette.open()" aria-label="Open Command Palette (Ctrl+K)">
          <mat-icon>search</mat-icon>
          <span class="cmd-text">Quick search or jump to...</span>
          <span class="cmd-shortcut"><kbd>Ctrl</kbd> <kbd>K</kbd></span>
        </button>

        <span class="spacer"></span>

        <!-- Right Side Tools -->
        <div class="header-right">
          <!-- Pending Today Notification Bell -->
          <button mat-icon-button class="tool-btn" routerLink="/appointments" [matTooltip]="pendingCount + ' Pending Appointments Today'">
            <mat-icon [matBadge]="pendingCount > 0 ? pendingCount : null" matBadgeColor="warn" matBadgeSize="small">notifications_none</mat-icon>
          </button>

          <!-- Theme Toggle -->
          <button mat-icon-button class="tool-btn" (click)="themeService.toggleTheme()" [matTooltip]="themeService.isDarkMode() ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            <mat-icon>{{ themeService.isDarkMode() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>

          <!-- User Badge -->
          <div class="user-pill" *ngIf="authService.currentUser() as user">
            <div class="avatar">{{ user.username.substring(0, 1).toUpperCase() }}</div>
            <div class="user-meta">
              <span class="name">{{ user.fullName || user.username }}</span>
              <span class="role">{{ user.role }}</span>
            </div>
          </div>

          <!-- Sign Out -->
          <button mat-icon-button class="tool-btn logout-btn" (click)="authService.logout()" matTooltip="Sign Out">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-toolbar>

      <!-- Breadcrumbs Bar -->
      <div class="breadcrumbs-bar" *ngIf="authService.isLoggedIn()">
        <div class="breadcrumbs-content">
          <mat-icon class="bc-home">home</mat-icon>
          <span class="bc-crumb">Portal</span>
          <mat-icon class="bc-sep">chevron_right</mat-icon>
          <span class="bc-active">{{ currentBreadcrumb }}</span>
        </div>
      </div>

      <!-- Sidenav Container -->
      <mat-sidenav-container class="sidenav-container" *ngIf="authService.isLoggedIn(); else publicView">
        <mat-sidenav #sidenav mode="side" opened class="app-sidenav">
          <div class="nav-label">CLINICAL SUITE</div>
          <mat-nav-list class="nav-links">
            <a mat-list-item routerLink="/patients" routerLinkActive="active-nav"
               *ngIf="authService.hasRole(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])">
              <mat-icon matListItemIcon>people_outline</mat-icon>
              <span matListItemTitle>Patients Directory</span>
            </a>

            <a mat-list-item routerLink="/appointments" routerLinkActive="active-nav"
               *ngIf="authService.hasRole(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])">
              <mat-icon matListItemIcon>event_available</mat-icon>
              <span matListItemTitle>Appointments Queue</span>
            </a>

            <a mat-list-item routerLink="/queue" routerLinkActive="active-nav"
               *ngIf="authService.hasRole(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])">
              <mat-icon matListItemIcon>live_tv</mat-icon>
              <span matListItemTitle>Live Queue Board</span>
            </a>

            <a mat-list-item routerLink="/reports" routerLinkActive="active-nav"
               *ngIf="authService.hasRole(['ADMIN'])">
              <mat-icon matListItemIcon>insights</mat-icon>
              <span matListItemTitle>Executive Reports</span>
            </a>
          </mat-nav-list>

          <div class="sidenav-bottom">
            <div class="system-status-chip">
              <span class="pulse-dot"></span>
              <span>OPD Online & Synced</span>
            </div>
          </div>
        </mat-sidenav>

        <mat-sidenav-content class="main-content">
          <router-outlet></router-outlet>
        </mat-sidenav-content>
      </mat-sidenav-container>

      <ng-template #publicView>
        <div class="public-viewport">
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
      z-index: 100000;
      height: 3px;
    }
    .header-toolbar {
      background: var(--card-bg) !important;
      color: var(--text-main) !important;
      height: 64px;
      padding: 0 20px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      gap: 16px;
      z-index: 100;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .mobile-toggle {
      display: none;
      @media (max-width: 900px) { display: flex; }
    }
    .brand-group {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
    }
    .brand-icon-box {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px var(--primary-glow);
    }
    .brand-name-group {
      display: flex;
      flex-direction: column;
      .brand-title {
        font-weight: 800;
        font-size: 16px;
        letter-spacing: -0.02em;
        line-height: 1.1;
      }
      .brand-badge {
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: var(--primary);
      }
    }
    .cmd-palette-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface-ground);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      padding: 6px 14px;
      cursor: pointer;
      color: var(--text-muted);
      font-size: 13px;
      transition: all 0.2s ease;
      margin-left: 20px;

      @media (max-width: 768px) { display: none; }

      mat-icon { font-size: 18px; width: 18px; height: 18px; }

      .cmd-shortcut {
        display: flex;
        gap: 2px;
        kbd {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          padding: 1px 5px;
          border-radius: 4px;
          font-size: 10px;
          color: var(--text-muted);
        }
      }

      &:hover {
        background: var(--primary-light);
        color: var(--primary);
        border-color: var(--primary);
      }
    }
    .header-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .tool-btn {
      color: var(--text-muted) !important;
      &:hover { color: var(--primary) !important; }
    }
    .user-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--surface-ground);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      padding: 3px 12px 3px 3px;
      margin-left: 4px;

      .avatar {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--primary);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 700;
      }
      .user-meta {
        display: flex;
        flex-direction: column;
        .name { font-size: 12px; font-weight: 600; color: var(--text-main); line-height: 1.1; }
        .role { font-size: 10px; color: var(--text-muted); text-transform: uppercase; }
      }
    }
    .breadcrumbs-bar {
      background: var(--surface-ground);
      border-bottom: 1px solid var(--border-color);
      padding: 8px 24px;
      font-size: 12px;
      .breadcrumbs-content {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--text-muted);
      }
      .bc-home { font-size: 15px; width: 15px; height: 15px; }
      .bc-sep { font-size: 14px; width: 14px; height: 14px; }
      .bc-active { font-weight: 600; color: var(--primary); }
    }
    .sidenav-container {
      flex: 1;
      background: var(--bg-color);
    }
    .app-sidenav {
      width: 250px;
      background: var(--card-bg) !important;
      border-right: 1px solid var(--border-color);
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
    }
    .nav-label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--text-light);
      padding: 4px 12px 10px;
    }
    .nav-links a {
      border-radius: var(--radius-md) !important;
      margin-bottom: 4px;
      color: var(--text-muted) !important;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.15s ease;
      mat-icon { color: var(--text-muted); }
      &:hover {
        background: var(--primary-light) !important;
        color: var(--primary) !important;
        mat-icon { color: var(--primary); }
      }
    }
    .active-nav {
      background: var(--primary-light) !important;
      color: var(--primary) !important;
      font-weight: 700 !important;
      mat-icon { color: var(--primary) !important; }
    }
    .sidenav-bottom {
      margin-top: auto;
      padding: 12px 8px 0;
      border-top: 1px solid var(--border-color);
      .system-status-chip {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        font-weight: 600;
        color: var(--text-muted);
      }
      .pulse-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #10b981;
        box-shadow: 0 0 6px #10b981;
      }
    }
    .main-content {
      background: var(--bg-color);
      overflow-y: auto;
    }
    .public-viewport {
      height: 100vh;
      overflow-y: auto;
    }
  `]
})
export class AppComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  currentBreadcrumb = 'Dashboard';
  pendingCount = 0;

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    public loadingService: LoadingService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.updateBreadcrumb(this.router.url);
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updateBreadcrumb(event.urlAfterRedirects || event.url);
      this.refreshNotificationCount();
    });

    if (this.authService.isLoggedIn()) {
      this.refreshNotificationCount();
    }
  }

  updateBreadcrumb(url: string): void {
    if (url.includes('/patients')) this.currentBreadcrumb = 'Patients Directory';
    else if (url.includes('/appointments')) this.currentBreadcrumb = 'Appointments Queue';
    else if (url.includes('/queue')) this.currentBreadcrumb = 'Live Token Queue Board';
    else if (url.includes('/consultation')) this.currentBreadcrumb = 'Outpatient Clinical Consultation';
    else if (url.includes('/reports')) this.currentBreadcrumb = 'Executive Analytics & Reports';
    else this.currentBreadcrumb = 'Overview';
  }

  refreshNotificationCount(): void {
    if (!this.authService.isLoggedIn()) return;
    this.apiService.getTodayAppointments().subscribe({
      next: (appts) => {
        this.pendingCount = appts.filter(a => a.status === 'BOOKED').length;
      },
      error: () => {}
    });
  }
}
