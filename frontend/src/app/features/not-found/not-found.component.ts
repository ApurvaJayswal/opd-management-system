import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found-container">
      <div class="not-found-card">
        <div class="graphic-circle">
          <mat-icon>healing</mat-icon>
        </div>
        <span class="code-badge">404 ERROR</span>
        <h1>Clinical Page Not Found</h1>
        <p>The patient record, queue board or clinical route you requested does not exist or has been relocated.</p>
        <button mat-flat-button color="primary" routerLink="/patients" class="home-btn">
          <mat-icon>arrow_back</mat-icon> Return to Dashboard
        </button>
      </div>
    </div>
  `,
  styles: [`
    .not-found-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 120px);
      padding: 24px;
    }
    .not-found-card {
      max-width: 480px;
      text-align: center;
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-2xl);
      padding: 48px 32px;
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
      align-items: center;

      .graphic-circle {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: var(--primary-light);
        color: var(--primary);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20px;
        mat-icon { font-size: 40px; width: 40px; height: 40px; }
      }
      .code-badge {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.1em;
        color: var(--primary);
        background: var(--surface-ground);
        padding: 4px 12px;
        border-radius: var(--radius-full);
        margin-bottom: 12px;
      }
      h1 {
        font-size: 24px;
        font-weight: 800;
        margin: 0 0 10px;
        color: var(--text-main);
      }
      p {
        font-size: 14px;
        color: var(--text-muted);
        line-height: 1.5;
        margin: 0 0 24px;
      }
      .home-btn {
        height: 44px !important;
        border-radius: var(--radius-md) !important;
        padding: 0 20px !important;
        font-weight: 600 !important;
      }
    }
  `]
})
export class NotFoundComponent {}
