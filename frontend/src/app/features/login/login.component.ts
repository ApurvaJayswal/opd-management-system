import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSnackBarModule
  ],
  template: `
    <div class="split-login-container">
      <!-- Left Visual Hero Column -->
      <div class="hero-column">
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <div class="hero-badge">
            <mat-icon>verified_user</mat-icon>
            <span>Production Clinical Suite</span>
          </div>

          <h1>Smart Outpatient Care & Triage System</h1>
          <p>
            Seamlessly coordinate registration, queue appointments, conduct vitals checkups,
            and monitor real-time hospital analytics through an integrated clinical interface.
          </p>

          <div class="hero-features">
            <div class="feature-item">
              <mat-icon>schedule</mat-icon>
              <span>Instant Outpatient Queuing</span>
            </div>
            <div class="feature-item">
              <mat-icon>monitor_heart</mat-icon>
              <span>Vitals & Clinical Note Tracking</span>
            </div>
            <div class="feature-item">
              <mat-icon>pie_chart</mat-icon>
              <span>Executive Workload Analytics</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Interactive Form Column -->
      <div class="form-column">
        <div class="login-box">
          <div class="form-header">
            <div class="logo-box">
              <mat-icon>local_hospital</mat-icon>
            </div>
            <h2>Welcome Back</h2>
            <p>Please enter your authorized medical staff credentials</p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
            <!-- Username Input -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Username / Staff ID</mat-label>
              <input matInput formControlName="username" placeholder="e.g. admin or dr.sharma" />
              <mat-icon matPrefix>person_outline</mat-icon>
              <mat-error *ngIf="loginForm.get('username')?.hasError('required')">
                Username is required
              </mat-error>
            </mat-form-field>

            <!-- Password Input with Show/Hide -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password" />
              <mat-icon matPrefix>lock_outline</mat-icon>
              <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button" [attr.aria-label]="'Hide password'">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">
                Password is required
              </mat-error>
            </mat-form-field>

            <button mat-flat-button color="primary" class="submit-btn" type="submit" [disabled]="loginForm.invalid || loading">
              <mat-icon *ngIf="!loading">login</mat-icon>
              <span>{{ loading ? 'Authenticating...' : 'Sign In to Portal' }}</span>
            </button>
          </form>

          <!-- Quick-Fill Chips Section -->
          <div class="quick-fill-section">
            <div class="quick-fill-title">
              <mat-icon>touch_app</mat-icon>
              <span>Demo Credentials (1-Click Fill)</span>
            </div>
            <div class="chip-row">
              <button type="button" class="credential-chip admin-chip" (click)="fill('admin', 'admin123')">
                <mat-icon>admin_panel_settings</mat-icon>
                <span>Admin</span>
              </button>

              <button type="button" class="credential-chip reception-chip" (click)="fill('reception', 'reception123')">
                <mat-icon>desk</mat-icon>
                <span>Receptionist</span>
              </button>

              <button type="button" class="credential-chip doctor-chip" (click)="fill('dr.sharma', 'doctor123')">
                <mat-icon>stethoscope</mat-icon>
                <span>Doctor</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .split-login-container {
      display: flex;
      min-height: 100vh;
      background-color: var(--bg-color);
    }
    .hero-column {
      flex: 1.2;
      position: relative;
      background: linear-gradient(135deg, #0369a1 0%, #0c4a6e 50%, #072738 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px;
      color: #ffffff;
      overflow: hidden;

      @media (max-width: 900px) {
        display: none;
      }
    }
    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 520px;

      .hero-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(8px);
        padding: 6px 14px;
        border-radius: 9999px;
        font-size: 13px;
        font-weight: 500;
        margin-bottom: 24px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
        }
      }

      h1 {
        font-size: 38px;
        font-weight: 800;
        line-height: 1.2;
        margin: 0 0 16px;
        letter-spacing: -0.03em;
      }

      p {
        font-size: 16px;
        line-height: 1.6;
        opacity: 0.9;
        margin-bottom: 32px;
      }
    }
    .hero-features {
      display: flex;
      flex-direction: column;
      gap: 16px;
      .feature-item {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 15px;
        font-weight: 500;
        mat-icon {
          color: #38bdf8;
        }
      }
    }
    .form-column {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 24px;
      background-color: var(--bg-color);
    }
    .login-box {
      width: 100%;
      max-width: 440px;
      background-color: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 20px;
      padding: 40px 32px;
      box-shadow: var(--card-shadow);
      animation: fadeIn 0.4s ease-out;
    }
    .form-header {
      text-align: center;
      margin-bottom: 28px;
      .logo-box {
        width: 54px;
        height: 54px;
        border-radius: 14px;
        background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 16px;
        box-shadow: 0 8px 16px rgba(2, 132, 199, 0.25);
        mat-icon {
          font-size: 32px;
          width: 32px;
          height: 32px;
        }
      }
      h2 {
        margin: 0 0 6px;
        font-size: 24px;
        font-weight: 700;
        color: var(--text-main);
        letter-spacing: -0.02em;
      }
      p {
        margin: 0;
        font-size: 14px;
        color: var(--text-muted);
      }
    }
    .full-width {
      width: 100%;
      margin-bottom: 12px;
    }
    .submit-btn {
      width: 100%;
      height: 48px;
      border-radius: 10px !important;
      font-size: 15px;
      font-weight: 600;
      margin-top: 8px;
      background-color: #0284c7 !important;
      color: #ffffff !important;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(2, 132, 199, 0.3) !important;
    }
    .quick-fill-section {
      margin-top: 28px;
      padding-top: 20px;
      border-top: 1px dashed var(--border-color);
      .quick-fill-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 12px;
        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }
      }
      .chip-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
    }
    .credential-chip {
      flex: 1 1 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 12px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.2s ease;
      background-color: var(--bg-color);
      color: var(--text-main);

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      }

      &.admin-chip {
        border-color: #bfdbfe;
        mat-icon { color: #2563eb; }
      }
      &.reception-chip {
        border-color: #fed7aa;
        mat-icon { color: #ea580c; }
      }
      &.doctor-chip {
        border-color: #bbf7d0;
        mat-icon { color: #16a34a; }
      }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  hidePassword = true;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  fill(u: string, p: string): void {
    this.loginForm.patchValue({ username: u, password: p });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.loading = true;
    this.authService.login(this.loginForm.value).subscribe({
      next: (user) => {
        this.loading = false;
        this.snackBar.open(`Welcome back, ${user.fullName || user.username}!`, 'Close', { duration: 3000 });
        if (user.role === 'DOCTOR') {
          this.router.navigate(['/appointments']);
        } else if (user.role === 'ADMIN') {
          this.router.navigate(['/reports']);
        } else {
          this.router.navigate(['/patients']);
        }
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.message || 'Invalid username or password';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }
}
