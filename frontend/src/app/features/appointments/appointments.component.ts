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
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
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
    MatChipsModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h2>Outpatient Appointments Queue</h2>
          <p>Schedule patient visits and monitor today's real-time consultation status</p>
        </div>
      </div>

      <!-- Booking Form (RECEPTIONIST/ADMIN) -->
      <mat-card class="form-card" *ngIf="canBook">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>more_time</mat-icon> Schedule New Outpatient Consultation
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="bookingForm" (ngSubmit)="onBook()">
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Select Patient</mat-label>
                <mat-select formControlName="patientId">
                  <mat-option *ngFor="let p of patientOptions" [value]="p.id">
                    {{ p.name }} ({{ p.phone }})
                  </mat-option>
                </mat-select>
                <mat-icon matPrefix>person_search</mat-icon>
                <mat-error *ngIf="bookingForm.get('patientId')?.hasError('required')">
                  Please select a patient
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Assign Doctor</mat-label>
                <mat-select formControlName="doctorId">
                  <mat-option *ngFor="let d of doctors" [value]="d.id">
                    {{ d.fullName }}
                  </mat-option>
                </mat-select>
                <mat-icon matPrefix>medical_information</mat-icon>
                <mat-error *ngIf="bookingForm.get('doctorId')?.hasError('required')">
                  Please select a doctor
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Appointment Date & Time</mat-label>
                <input matInput type="datetime-local" formControlName="dateTime" [min]="minDateTime" />
                <mat-icon matPrefix>calendar_today</mat-icon>
                <mat-error *ngIf="bookingForm.get('dateTime')?.hasError('required')">
                  Date and time are required
                </mat-error>
              </mat-form-field>
            </div>

            <div class="actions-row">
              <button mat-flat-button color="primary" type="submit" [disabled]="bookingForm.invalid || submitting">
                <mat-icon>check_circle</mat-icon> Confirm Appointment
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Today's Appointments Table -->
      <mat-card class="table-card">
        <mat-card-header class="table-header">
          <mat-card-title>
            <mat-icon>view_timeline</mat-icon> Today's Clinical Schedule
          </mat-card-title>
          <button mat-stroked-button (click)="loadTodayAppointments()">
            <mat-icon>refresh</mat-icon> Refresh Queue
          </button>
        </mat-card-header>

        <mat-card-content>
          <table mat-table [dataSource]="todayAppointments" class="full-width">
            <ng-container matColumnDef="time">
              <th mat-header-cell *matHeaderCellDef> Scheduled Time </th>
              <td mat-cell *matCellDef="let a">
                <div class="time-cell">
                  <mat-icon>schedule</mat-icon>
                  <span>{{ a.dateTime | date:'shortTime' }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef> Patient Information </th>
              <td mat-cell *matCellDef="let a">
                <div class="patient-cell">
                  <span class="p-name">{{ a.patientName }}</span>
                  <span class="p-meta">{{ a.patientGender }} • {{ a.patientAge }} yrs • Tel: {{ a.patientPhone }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="doctor">
              <th mat-header-cell *matHeaderCellDef> Assigned Physician </th>
              <td mat-cell *matCellDef="let a">
                <div class="doctor-cell">
                  <mat-icon>stethoscope</mat-icon>
                  <span>{{ a.doctorName }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef> Status </th>
              <td mat-cell *matCellDef="let a">
                <!-- Color-Coded Status Badge -->
                <span class="status-badge" [ngClass]="a.status">{{ a.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef> Operations </th>
              <td mat-cell *matCellDef="let a">
                <div class="action-buttons">
                  <!-- Start/Open Consultation (DOCTOR / ADMIN) -->
                  <button mat-flat-button color="primary" class="action-btn"
                          *ngIf="canConsult && a.status !== 'CANCELLED'"
                          (click)="startConsultation(a)">
                    <mat-icon>{{ a.status === 'COMPLETED' ? 'visibility' : 'assignment' }}</mat-icon>
                    <span>{{ a.status === 'COMPLETED' ? 'View Record' : 'Start Consult' }}</span>
                  </button>

                  <!-- Cancel Appointment (RECEPTIONIST / ADMIN) -->
                  <button mat-button color="warn" class="cancel-btn"
                          *ngIf="canCancel && a.status === 'BOOKED'"
                          (click)="cancelAppointment(a)">
                    <mat-icon>close</mat-icon> Cancel
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>

            <!-- Friendly Empty State -->
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" [attr.colspan]="displayedColumns.length">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <mat-icon>event_busy</mat-icon>
                  </div>
                  <h4>No Appointments Scheduled Today</h4>
                  <p>The queue for today is currently clear. Use the form above to book a new appointment.</p>
                </div>
              </td>
            </tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-card, .table-card {
      margin-bottom: 24px;
    }
    .form-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-top: 8px;
    }
    .form-col {
      flex: 1 1 240px;
    }
    .actions-row {
      display: flex;
      justify-content: flex-end;
      margin-top: 4px;
    }
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
    }
    .time-cell {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      color: var(--text-main);
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--primary-color);
      }
    }
    .patient-cell {
      display: flex;
      flex-direction: column;
      .p-name {
        font-weight: 600;
        color: var(--text-main);
      }
      .p-meta {
        font-size: 12px;
        color: var(--text-muted);
      }
    }
    .doctor-cell {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: var(--text-main);
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--text-muted);
      }
    }
    .action-buttons {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .action-btn {
      height: 34px !important;
      font-size: 13px !important;
      border-radius: 8px !important;
      padding: 0 14px !important;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }
    .cancel-btn {
      height: 34px !important;
      font-size: 13px !important;
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }
    .full-width {
      width: 100%;
    }
  `]
})
export class AppointmentsComponent implements OnInit {
  bookingForm: FormGroup;
  doctors: Doctor[] = [];
  patientOptions: Patient[] = [];
  todayAppointments: Appointment[] = [];
  displayedColumns: string[] = ['time', 'patient', 'doctor', 'status', 'actions'];

  minDateTime = '';
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.bookingForm = this.fb.group({
      patientId: [null, Validators.required],
      doctorId: [null, Validators.required],
      dateTime: ['', Validators.required]
    });
  }

  get canBook(): boolean {
    return this.authService.hasRole(['RECEPTIONIST', 'ADMIN']);
  }

  get canCancel(): boolean {
    return this.authService.hasRole(['RECEPTIONIST', 'ADMIN']);
  }

  get canConsult(): boolean {
    return this.authService.hasRole(['DOCTOR', 'ADMIN']);
  }

  ngOnInit(): void {
    this.setMinDateTime();
    this.loadDoctors();
    this.loadPatientOptions();
    this.loadTodayAppointments();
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
    this.apiService.getTodayAppointments().subscribe({
      next: (appts) => this.todayAppointments = appts,
      error: () => this.snackBar.open('Failed to load today appointments', 'Close', { duration: 3000 })
    });
  }

  onBook(): void {
    if (this.bookingForm.invalid) return;

    this.submitting = true;
    this.apiService.bookAppointment(this.bookingForm.value).subscribe({
      next: () => {
        this.submitting = false;
        this.snackBar.open('Appointment booked successfully!', 'Close', { duration: 3000 });
        this.bookingForm.reset();
        this.loadTodayAppointments();
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to book appointment';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  cancelAppointment(appt: Appointment): void {
    if (!appt.id) return;
    if (confirm(`Are you sure you want to cancel the appointment for ${appt.patientName}?`)) {
      this.apiService.cancelAppointment(appt.id).subscribe({
        next: () => {
          this.snackBar.open('Appointment cancelled', 'Close', { duration: 3000 });
          this.loadTodayAppointments();
        },
        error: (err) => {
          const msg = err.error?.message || 'Could not cancel appointment';
          this.snackBar.open(msg, 'Close', { duration: 4000 });
        }
      });
    }
  }

  startConsultation(appt: Appointment): void {
    this.router.navigate(['/consultation', appt.id]);
  }
}
