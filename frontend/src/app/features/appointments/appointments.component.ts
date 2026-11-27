import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Appointment, Doctor, Patient } from '../../core/models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatButtonToggleModule,
    MatTooltipModule
  ],
  template: `
    <div class="container">
      <!-- Header -->
      <div class="glass-header-card">
        <div>
          <h2>Outpatient Appointments & Schedule</h2>
          <p>Book visits, track real-time queue states, and manage clinical consultations.</p>
        </div>
        <div class="header-controls">
          <!-- View Toggle: List vs Day Timeline -->
          <mat-button-toggle-group [value]="viewMode" (change)="viewMode = $event.value" class="view-toggle">
            <mat-button-toggle value="list">
              <mat-icon>format_list_bulleted</mat-icon> List View
            </mat-button-toggle>
            <mat-button-toggle value="timeline">
              <mat-icon>calendar_view_day</mat-icon> Day Timeline
            </mat-button-toggle>
          </mat-button-toggle-group>

          <button mat-flat-button color="primary" *ngIf="canBook" (click)="showBookForm = !showBookForm">
            <mat-icon>{{ showBookForm ? 'remove' : 'add' }}</mat-icon>
            <span>{{ showBookForm ? 'Cancel' : 'Book Appointment' }}</span>
          </button>
        </div>
      </div>

      <!-- Booking Form (Collapsible/Polished) -->
      <mat-card class="booking-card" *ngIf="canBook && showBookForm" [class.shake-on-error]="bookingSubmitted && bookingForm.invalid">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>add_alarm</mat-icon> Schedule Patient Appointment
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="bookingForm" (ngSubmit)="onBook()">
            <div class="form-grid">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Select Patient</mat-label>
                <mat-select formControlName="patientId">
                  <mat-option *ngFor="let p of patientOptions" [value]="p.id">
                    {{ p.name }} ({{ p.phone }})
                  </mat-option>
                </mat-select>
                <mat-icon matPrefix>person</mat-icon>
                <mat-error *ngIf="bookingForm.get('patientId')?.hasError('required')">Patient is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Assign Doctor</mat-label>
                <mat-select formControlName="doctorId">
                  <mat-option *ngFor="let d of doctors" [value]="d.id">
                    {{ d.fullName }}
                  </mat-option>
                </mat-select>
                <mat-icon matPrefix>medical_services</mat-icon>
                <mat-error *ngIf="bookingForm.get('doctorId')?.hasError('required')">Doctor is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Date & Time</mat-label>
                <input matInput type="datetime-local" formControlName="dateTime" [min]="minDateTime" />
                <mat-icon matPrefix>event</mat-icon>
                <mat-error *ngIf="bookingForm.get('dateTime')?.hasError('required')">Date & Time is required</mat-error>
              </mat-form-field>
            </div>

            <div class="form-actions">
              <button mat-button type="button" (click)="showBookForm = false">Cancel</button>
              <button mat-flat-button color="primary" type="submit" [disabled]="bookingForm.invalid || submitting">
                <mat-icon>check</mat-icon> Confirm Booking
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- VIEW 1: Traditional Polished Table -->
      <mat-card class="table-card" *ngIf="viewMode === 'list'">
        <div class="table-header-row">
          <div class="title-with-count">
            <h3>Today's Queue List</h3>
            <span class="count-badge">{{ todayAppointments.length }} scheduled</span>
          </div>
          <button mat-stroked-button (click)="loadTodayAppointments()" class="refresh-btn">
            <mat-icon>refresh</mat-icon> Refresh
          </button>
        </div>

        <!-- Skeleton Loading -->
        <div class="skeleton-wrap" *ngIf="loading">
          <div class="skeleton-row" *ngFor="let i of [1,2,3,4]">
            <div class="skeleton skel-time"></div>
            <div class="skeleton skel-patient"></div>
            <div class="skeleton skel-doc"></div>
            <div class="skeleton skel-status"></div>
          </div>
        </div>

        <div class="table-responsive" *ngIf="!loading">
          <table mat-table [dataSource]="todayAppointments" class="mat-mdc-table">
            <ng-container matColumnDef="time">
              <th mat-header-cell *matHeaderCellDef> Scheduled </th>
              <td mat-cell *matCellDef="let a">
                <div class="time-block">
                  <mat-icon>schedule</mat-icon>
                  <span>{{ a.dateTime | date:'shortTime' }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef> Patient Details </th>
              <td mat-cell *matCellDef="let a">
                <div class="patient-cell">
                  <span class="p-name">{{ a.patientName }}</span>
                  <span class="p-sub">{{ a.patientGender }}, {{ a.patientAge }} yrs • Tel: {{ a.patientPhone }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="doctor">
              <th mat-header-cell *matHeaderCellDef> Physician </th>
              <td mat-cell *matCellDef="let a">
                <div class="doctor-name">{{ a.doctorName }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef> Status </th>
              <td mat-cell *matCellDef="let a">
                <span class="status-badge" [ngClass]="a.status">{{ a.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="text-right"> Actions </th>
              <td mat-cell *matCellDef="let a" class="text-right">
                <div class="action-btn-group">
                  <button mat-flat-button color="primary" class="consult-btn"
                          *ngIf="canConsult && a.status !== 'CANCELLED'"
                          (click)="startConsultation(a)">
                    <mat-icon>{{ a.status === 'COMPLETED' ? 'visibility' : 'assignment' }}</mat-icon>
                    <span>{{ a.status === 'COMPLETED' ? 'View Record' : 'Consult' }}</span>
                  </button>

                  <button mat-icon-button color="warn" matTooltip="Cancel Visit"
                          *ngIf="canCancel && a.status === 'BOOKED'"
                          (click)="cancelAppointment(a)">
                    <mat-icon>close</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>

            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" [attr.colspan]="displayedColumns.length">
                <div class="empty-state">
                  <div class="empty-icon-wrap"><mat-icon>event_available</mat-icon></div>
                  <h4>No Appointments Scheduled for Today</h4>
                  <p>Queue is all clear. Click "Book Appointment" above to schedule a patient consultation.</p>
                </div>
              </td>
            </tr>
          </table>
        </div>
      </mat-card>

      <!-- VIEW 2: Interactive Day Timeline View -->
      <mat-card class="timeline-card" *ngIf="viewMode === 'timeline'">
        <div class="timeline-header">
          <h3>Physician Day Timeline</h3>
          <p>Visual schedule distribution across active doctor rooms</p>
        </div>

        <div class="timeline-grid">
          <!-- Time Track -->
          <div class="doctor-column" *ngFor="let doc of doctors">
            <div class="doc-col-header">
              <div class="doc-title">{{ doc.fullName }}</div>
              <span class="appt-count">{{ getAppointmentsForDoctor(doc.id).length }} visits</span>
            </div>

            <div class="timeline-slot-container">
              <div
                *ngFor="let appt of getAppointmentsForDoctor(doc.id)"
                class="timeline-appointment-block"
                [ngClass]="appt.status"
                (click)="canConsult ? startConsultation(appt) : null">
                <div class="block-time">{{ appt.dateTime | date:'shortTime' }}</div>
                <div class="block-patient">{{ appt.patientName }}</div>
                <div class="block-footer">
                  <span class="block-status">{{ appt.status }}</span>
                  <span class="block-age">{{ appt.patientAge }}y</span>
                </div>
              </div>

              <div *ngIf="getAppointmentsForDoctor(doc.id).length === 0" class="empty-timeline-doc">
                No bookings scheduled for today
              </div>
            </div>
          </div>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .header-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .view-toggle {
      background: var(--card-bg);
      border-radius: var(--radius-md);
      overflow: hidden;
      border: 1px solid var(--border-color);
    }
    .booking-card {
      margin-bottom: 24px;
      animation: fadeIn 0.3s ease;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 8px;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 12px;
    }
    .table-header-row {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
      .title-with-count {
        display: flex;
        align-items: center;
        gap: 10px;
        h3 { margin: 0; font-size: 16px; font-weight: 700; }
        .count-badge {
          background: var(--primary-light);
          color: var(--primary);
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: var(--radius-full);
        }
      }
    }
    .time-block {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
      color: var(--text-main);
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--primary); }
    }
    .patient-cell {
      display: flex;
      flex-direction: column;
      .p-name { font-weight: 600; color: var(--text-main); }
      .p-sub { font-size: 11px; color: var(--text-muted); }
    }
    .doctor-name {
      font-weight: 500;
      color: var(--text-main);
    }
    .action-btn-group {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
    }
    .consult-btn {
      height: 32px !important;
      font-size: 12px !important;
      border-radius: var(--radius-md) !important;
      display: flex;
      align-items: center;
      gap: 4px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }
    .text-right { text-align: right; }

    /* Skeleton Loading */
    .skeleton-wrap {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .skeleton-row {
      display: flex;
      align-items: center;
      gap: 20px;
      .skel-time { width: 80px; height: 20px; }
      .skel-patient { width: 220px; height: 24px; }
      .skel-doc { width: 160px; height: 20px; }
      .skel-status { width: 90px; height: 22px; margin-left: auto; }
    }

    /* Day Timeline View Styles */
    .timeline-card {
      padding: 20px !important;
    }
    .timeline-header {
      margin-bottom: 20px;
      h3 { margin: 0 0 4px; font-size: 17px; font-weight: 700; }
      p { margin: 0; font-size: 13px; color: var(--text-muted); }
    }
    .timeline-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }
    .doctor-column {
      background: var(--surface-ground);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .doc-col-header {
      background: var(--card-bg);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      .doc-title { font-weight: 700; font-size: 14px; }
      .appt-count { font-size: 11px; font-weight: 600; color: var(--primary); }
    }
    .timeline-slot-container {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 220px;
    }
    .timeline-appointment-block {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 4px;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-sm);
        border-color: var(--primary);
      }

      &.BOOKED { border-left: 4px solid var(--primary); }
      &.COMPLETED { border-left: 4px solid var(--success); }
      &.CANCELLED { border-left: 4px solid var(--danger); opacity: 0.6; }

      .block-time { font-size: 11px; font-weight: 700; color: var(--primary); }
      .block-patient { font-weight: 600; font-size: 14px; }
      .block-footer {
        display: flex;
        justify-content: space-between;
        font-size: 11px;
        color: var(--text-muted);
        margin-top: 4px;
        .block-status { font-weight: 600; }
      }
    }
    .empty-timeline-doc {
      margin: auto 0;
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
      font-style: italic;
      padding: 24px 0;
    }
  `]
})
export class AppointmentsComponent implements OnInit {
  bookingForm: FormGroup;
  doctors: Doctor[] = [];
  patientOptions: Patient[] = [];
  todayAppointments: Appointment[] = [];
  displayedColumns: string[] = ['time', 'patient', 'doctor', 'status', 'actions'];

  viewMode: 'list' | 'timeline' = 'list';
  minDateTime = '';
  loading = false;
  submitting = false;
  bookingSubmitted = false;
  showBookForm = false;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    private toast: ToastService,
    private router: Router
  ) {
    this.bookingForm = this.fb.group({
      patientId: [null, Validators.required],
      doctorId: [null, Validators.required],
      dateTime: ['', Validators.required]
    });
  }

  get canBook(): boolean { return this.authService.hasRole(['RECEPTIONIST', 'ADMIN']); }
  get canCancel(): boolean { return this.authService.hasRole(['RECEPTIONIST', 'ADMIN']); }
  get canConsult(): boolean { return this.authService.hasRole(['DOCTOR', 'ADMIN']); }

  ngOnInit(): void {
    this.setMinDateTime();
    this.loadDoctors();
    this.loadPatientOptions();
    this.loadTodayAppointments();

    const state = history.state;
    if (state && state.preselectPatientId) {
      this.bookingForm.patchValue({ patientId: state.preselectPatientId });
      this.showBookForm = true;
    }
  }

  setMinDateTime(): void {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    this.minDateTime = now.toISOString().slice(0, 16);
  }

  loadDoctors(): void {
    this.apiService.getDoctors().subscribe(docs => this.doctors = docs);
  }

  loadPatientOptions(): void {
    this.apiService.searchPatients('', 0, 50).subscribe(p => this.patientOptions = p.content);
  }

  loadTodayAppointments(): void {
    this.loading = true;
    this.apiService.getTodayAppointments().subscribe({
      next: (appts) => {
        this.todayAppointments = appts;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.error('Could not load appointment queue');
      }
    });
  }

  getAppointmentsForDoctor(doctorId: number): Appointment[] {
    return this.todayAppointments.filter(a => a.doctorId === doctorId);
  }

  onBook(): void {
    this.bookingSubmitted = true;
    if (this.bookingForm.invalid) return;

    this.submitting = true;
    this.apiService.bookAppointment(this.bookingForm.value).subscribe({
      next: () => {
        this.submitting = false;
        this.bookingSubmitted = false;
        this.showBookForm = false;
        this.toast.success('Appointment scheduled successfully!');
        this.bookingForm.reset();
        this.loadTodayAppointments();
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to book appointment';
        this.toast.error(msg);
      }
    });
  }

  cancelAppointment(appt: Appointment): void {
    if (!appt.id) return;
    if (confirm(`Cancel appointment for patient ${appt.patientName}?`)) {
      this.apiService.cancelAppointment(appt.id).subscribe({
        next: () => {
          this.toast.info('Appointment cancelled');
          this.loadTodayAppointments();
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Failed to cancel');
        }
      });
    }
  }

  startConsultation(appt: Appointment): void {
    this.router.navigate(['/consultation', appt.id]);
  }
}
