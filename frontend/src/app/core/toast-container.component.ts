import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ToastService, ToastMessage } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="toast-stack" aria-live="polite" aria-label="Notifications">
      <div
        *ngFor="let toast of toastService.toasts()"
        class="toast-card"
        [ngClass]="toast.type"
        role="alert">
        <div class="toast-icon-wrap">
          <mat-icon *ngIf="toast.type === 'success'">check_circle</mat-icon>
          <mat-icon *ngIf="toast.type === 'error'">error</mat-icon>
          <mat-icon *ngIf="toast.type === 'warning'">warning</mat-icon>
          <mat-icon *ngIf="toast.type === 'info'">info</mat-icon>
        </div>
        <div class="toast-body">
          <div class="toast-title" *ngIf="toast.title">{{ toast.title }}</div>
          <div class="toast-msg">{{ toast.message }}</div>
        </div>
        <button class="toast-close" (click)="toastService.dismiss(toast.id)" aria-label="Close notification">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 24px;
      right: 24px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
      max-width: 380px;
      width: calc(100vw - 48px);
    }
    .toast-card {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: var(--radius-lg, 14px);
      background: var(--card-bg, #ffffff);
      color: var(--text-main, #0f172a);
      border: 1px solid var(--border-color, #e2e8f0);
      box-shadow: 0 10px 25px -4px rgba(0, 0, 0, 0.15), 0 4px 12px -2px rgba(0, 0, 0, 0.1);
      animation: toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      transition: all 0.25s ease;

      &.success {
        border-left: 5px solid #10b981;
        .toast-icon-wrap mat-icon { color: #10b981; }
      }
      &.error {
        border-left: 5px solid #ef4444;
        .toast-icon-wrap mat-icon { color: #ef4444; }
      }
      &.warning {
        border-left: 5px solid #f59e0b;
        .toast-icon-wrap mat-icon { color: #f59e0b; }
      }
      &.info {
        border-left: 5px solid var(--primary-color, #0284c7);
        .toast-icon-wrap mat-icon { color: var(--primary-color, #0284c7); }
      }
    }
    .toast-icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 1px;
      mat-icon {
        font-size: 22px;
        width: 22px;
        height: 22px;
      }
    }
    .toast-body {
      flex: 1;
      .toast-title {
        font-weight: 600;
        font-size: 14px;
        line-height: 1.2;
        margin-bottom: 2px;
      }
      .toast-msg {
        font-size: 13px;
        line-height: 1.4;
        color: var(--text-muted, #64748b);
      }
    }
    .toast-close {
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      color: var(--text-muted, #94a3b8);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      &:hover {
        color: var(--text-main, #0f172a);
      }
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }
    @keyframes toastSlideIn {
      from {
        opacity: 0;
        transform: translateX(40px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }
  `]
})
export class ToastContainerComponent {
  constructor(public toastService: ToastService) {}
}
