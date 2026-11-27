import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { Appointment, Consultation } from '../../core/models';

@Component({
  selector: 'app-consultation',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container" *ngIf="appointment">
      <div class="consultation-layout">
        <!-- Main Clinical Form -->
        <div class="main-column">
          <!-- Patient Banner Header -->
          <mat-card class="patient-banner">
            <div class="banner-content">
              <div class="patient-avatar">
                <mat-icon>person</mat-icon>
              </div>
              <div class="patient-info">
                <h3>{{ appointment.patientName }}</h3>
                <p>
                  <span>Gender: <strong>{{ appointment.patientGender }}</strong></span> |
                  <span>Age: <strong>{{ appointment.patientAge }} years</strong></span> |
                  <span>Phone: <strong>{{ appointment.patientPhone }}</strong></span>
                </p>
                <div class="visit-meta">
                  <span>Assigned Doctor: <b>{{ appointment.doctorName }}</b></span>
                  <span class="status-badge" [ngClass]="appointment.status">{{ appointment.status }}</span>
                </div>
              </div>
            </div>
          </mat-card>

          <!-- Completed Notice -->
          <div class="alert-info" *ngIf="isCompleted">
            <mat-icon>lock</mat-icon>
            <div>
              <strong>Consultation Completed & Locked</strong>
              <p>This record was finalized on {{ consultation?.completedAt | date:'medium' }} and is now strictly read-only.</p>
            </div>
          </div>

          <!-- Consultation Form -->
          <mat-card class="form-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>vital_signs</mat-icon> Clinical Examination & Notes
              </mat-card-title>
            </mat-card-header>

            <mat-card-content>
              <form [formGroup]="consultForm">
                <div class="vitals-row">
                  <mat-form-field appearance="outline" class="vitals-field">
                    <mat-label>Blood Pressure (mmHg)</mat-label>
                    <input matInput formControlName="bloodPressure" placeholder="e.g. 120/80" />
                    <mat-icon matSuffix>favorite</mat-icon>
                    <mat-error *ngIf="consultForm.get('bloodPressure')?.hasError('pattern')">
                      Format must be like 120/80
                    </mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="vitals-field">
                    <mat-label>Body Temperature (°F)</mat-label>
                    <input matInput type="number" step="0.1" formControlName="temperature" placeholder="e.g. 98.6" />
                    <mat-icon matSuffix>thermostat</mat-icon>
                  </mat-form-field>
                </div>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Clinical Notes / Diagnosis / Prescription (Max 1000 characters)</mat-label>
                  <textarea matInput rows="6" formControlName="notes" maxlength="1000"
                            placeholder="Enter symptoms, physical findings, diagnosis, and prescription details..."></textarea>
                  <mat-hint align="end">{{ consultForm.get('notes')?.value?.length || 0 }}/1000</mat-hint>
                  <mat-error *ngIf="consultForm.get('notes')?.hasError('maxlength')">
                    Notes cannot exceed 1000 characters
                  </mat-error>
                </mat-form-field>

                <div class="actions-bar" *ngIf="!isCompleted">
                  <button mat-stroked-button color="primary" type="button" (click)="saveDraft()" [disabled]="saving">
                    <mat-icon>save</mat-icon> Save Draft
                  </button>
                  <button mat-raised-button color="primary" type="button" (click)="completeConsultation()" [disabled]="saving">
                    <mat-icon>task_alt</mat-icon> Complete Consultation
                  </button>
                  <button mat-button type="button" (click)="goBack()">Cancel</button>
                </div>

                <div class="actions-bar" *ngIf="isCompleted">
                  <button mat-stroked-button (click)="goBack()">
                    <mat-icon>arrow_back</mat-icon> Back to Appointments
                  </button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Side Column: Patient History -->
        <div class="side-column">
          <mat-card class="history-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>history</mat-icon> Past Consultations
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div *ngIf="history.length === 0" class="no-history">
                No past completed consultations on file for this patient.
              </div>

              <div class="history-list" *ngIf="history.length > 0">
                <div class="history-item" *ngFor="let item of history">
                  <div class="h-date">{{ item.completedAt | date:'mediumDate' }}</div>
                  <div class="h-doc">Doctor: {{ item.doctorName }}</div>
                  <div class="h-vitals">
                    <span *ngIf="item.bloodPressure">BP: {{ item.bloodPressure }}</span>
                    <span *ngIf="item.temperature">Temp: {{ item.temperature }}°F</span>
                  </div>
                  <div class="h-notes" *ngIf="item.notes">
                    "{{ item.notes }}"
                  </div>
                  <mat-divider></mat-divider>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .consultation-layout {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;
    }
    .main-column {
      flex: 2 1 500px;
    }
    .side-column {
      flex: 1 1 300px;
    }
    .patient-banner {
      margin-bottom: 20px;
      padding: 16px;
      border-left: 5px solid #1a237e;
      .banner-content {
        display: flex;
        gap: 16px;
        align-items: center;
      }
      .patient-avatar {
        background-color: #e8eaf6;
        border-radius: 50%;
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        mat-icon {
          color: #3f51b5;
        }
      }
      .patient-info {
        h3 {
          margin: 0 0 4px;
        }
        p {
          margin: 0 0 6px;
          color: #555;
          font-size: 13px;
        }
        .visit-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
        }
      }
    }
    .alert-info {
      display: flex;
      gap: 12px;
      align-items: center;
      background-color: #e3f2fd;
      color: #0d47a1;
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      p {
        margin: 4px 0 0;
        font-size: 12px;
      }
    }
    .form-card {
      padding-top: 8px;
    }
    .vitals-row {
      display: flex;
      gap: 16px;
      margin-top: 16px;
      .vitals-field {
        flex: 1;
      }
    }
    .full-width {
      width: 100%;
      margin-top: 8px;
    }
    .actions-bar {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 16px;
    }
    .history-card {
      max-height: 80vh;
      overflow-y: auto;
    }
    .history-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 12px;
    }
    .history-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      .h-date {
        font-weight: 600;
        color: #1a237e;
      }
      .h-doc {
        color: #555;
      }
      .h-vitals {
        display: flex;
        gap: 12px;
        color: #d32f2f;
        font-weight: 500;
      }
      .h-notes {
        font-style: italic;
        color: #444;
        background: #f8fafc;
        padding: 6px;
        border-radius: 4px;
      }
      mat-divider {
        margin-top: 8px;
      }
    }
    .no-history {
      padding: 16px 0;
      color: #888;
      font-style: italic;
    }
  `]
})
export class ConsultationComponent implements OnInit {
  appointmentId!: number;
  appointment?: Appointment;
  consultation?: Consultation;
  history: Consultation[] = [];

  consultForm: FormGroup;
  isCompleted = false;
  saving = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private apiService: ApiService,
    private snackBar: MatSnackBar
  ) {
    this.consultForm = this.fb.group({
      bloodPressure: ['', Validators.pattern(/^([0-9]{2,3}\/[0-9]{2,3})?$/)],
      temperature: [null],
      notes: ['', Validators.maxLength(1000)]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('appointmentId');
    if (id) {
      this.appointmentId = +id;
      this.loadAppointmentDetails();
    }
  }

  loadAppointmentDetails(): void {
    this.apiService.getAppointmentById(this.appointmentId).subscribe({
      next: (appt) => {
        this.appointment = appt;
        this.isCompleted = (appt.status === 'COMPLETED');

        // Load existing consultation draft or completed details
        this.apiService.getConsultation(this.appointmentId).subscribe(c => {
          if (c) {
            this.consultation = c;
            this.consultForm.patchValue({
              bloodPressure: c.bloodPressure,
              temperature: c.temperature,
              notes: c.notes
            });
            if (c.isCompleted || this.isCompleted) {
              this.isCompleted = true;
              this.consultForm.disable();
            }
          }
        });

        // Load previous consultations for this patient
        this.apiService.getPatientConsultations(appt.patientId).subscribe(h => {
          // Exclude current appointment's consultation from past history
          this.history = h.filter(item => item.appointmentId !== this.appointmentId);
        });
      },
      error: () => {
        this.snackBar.open('Failed to load appointment details', 'Close', { duration: 3000 });
        this.router.navigate(['/appointments']);
      }
    });
  }

  saveDraft(): void {
    if (this.consultForm.invalid) return;

    this.saving = true;
    this.apiService.saveConsultationDraft(this.appointmentId, this.consultForm.value).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open('Consultation draft saved successfully', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.saving = false;
        const msg = err.error?.message || 'Error saving draft';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  completeConsultation(): void {
    if (this.consultForm.invalid) return;

    if (confirm('Finalize and complete consultation? Once completed, details cannot be altered.')) {
      this.saving = true;
      this.apiService.completeConsultation(this.appointmentId, this.consultForm.value).subscribe({
        next: (res) => {
          this.saving = false;
          this.isCompleted = true;
          this.consultForm.disable();
          this.consultation = res;
          if (this.appointment) {
            this.appointment.status = 'COMPLETED';
          }
          this.snackBar.open('Consultation completed and locked!', 'Close', { duration: 3500 });
        },
        error: (err) => {
          this.saving = false;
          const msg = err.error?.message || 'Error completing consultation';
          this.snackBar.open(msg, 'Close', { duration: 4000 });
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/appointments']);
  }
}
