import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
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
    MatTooltipModule
  ],
  template: `
    <div class="container" *ngIf="appointment">
      <!-- Sticky Patient Clinical Banner -->
      <div class="sticky-patient-banner">
        <div class="banner-avatar">
          {{ appointment.patientName?.substring(0, 1)?.toUpperCase() }}
        </div>
        <div class="banner-info">
          <div class="banner-top">
            <h3>{{ appointment.patientName }}</h3>
            <span class="status-badge" [ngClass]="appointment.status">{{ appointment.status }}</span>
          </div>
          <div class="banner-meta">
            <span>{{ appointment.patientGender }} • {{ appointment.patientAge }} yrs</span>
            <span class="sep">|</span>
            <span>Tel: {{ appointment.patientPhone }}</span>
            <span class="sep">|</span>
            <span>Assigned: <strong>{{ appointment.doctorName }}</strong></span>
          </div>
        </div>

        <div class="autosave-status" *ngIf="!isCompleted">
          <mat-icon class="sync-icon" [class.spinning]="saving">sync</mat-icon>
          <span>{{ autosaveStatus }}</span>
        </div>
      </div>

      <div class="consultation-layout">
        <!-- Main Form Column -->
        <div class="main-form-col">
          <!-- Completed Lock Notice -->
          <div class="completed-lock-card" *ngIf="isCompleted">
            <mat-icon>lock</mat-icon>
            <div>
              <strong>Finalized & Locked Medical Record</strong>
              <p>Completed on {{ consultation?.completedAt | date:'medium' }}. Record is archived in permanent history and read-only.</p>
            </div>
          </div>

          <!-- Clinical Record Entry -->
          <mat-card class="clinical-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>vital_signs</mat-icon> Patient Vitals & Clinical Examination
              </mat-card-title>
            </mat-card-header>

            <mat-card-content>
              <form [formGroup]="consultForm">
                <!-- Vitals Row with Smart Clinical Badges -->
                <div class="vitals-row">
                  <!-- Blood Pressure -->
                  <div class="vital-input-group">
                    <mat-form-field appearance="outline" class="vital-field">
                      <mat-label>Blood Pressure (mmHg)</mat-label>
                      <input matInput formControlName="bloodPressure" placeholder="120/80" (input)="evaluateVitals()" />
                      <mat-icon matSuffix>favorite</mat-icon>
                      <mat-error *ngIf="consultForm.get('bloodPressure')?.hasError('pattern')">
                        Format must be e.g. 120/80
                      </mat-error>
                    </mat-form-field>

                    <!-- BP Indicator Badge -->
                    <div class="vital-badge" *ngIf="bpStatus" [ngClass]="bpStatus.type">
                      <mat-icon>{{ bpStatus.icon }}</mat-icon>
                      <span>{{ bpStatus.label }}</span>
                    </div>
                  </div>

                  <!-- Temperature -->
                  <div class="vital-input-group">
                    <mat-form-field appearance="outline" class="vital-field">
                      <mat-label>Body Temperature (°F)</mat-label>
                      <input matInput type="number" step="0.1" formControlName="temperature" placeholder="98.6" (input)="evaluateVitals()" />
                      <mat-icon matSuffix>thermostat</mat-icon>
                    </mat-form-field>

                    <!-- Temperature Indicator Badge -->
                    <div class="vital-badge" *ngIf="tempStatus" [ngClass]="tempStatus.type">
                      <mat-icon>{{ tempStatus.icon }}</mat-icon>
                      <span>{{ tempStatus.label }}</span>
                    </div>
                  </div>
                </div>

                <!-- Notes / Prescription with Character Counter -->
                <mat-form-field appearance="outline" class="full-width-notes">
                  <mat-label>Clinical Observations / Diagnosis / Prescription Notes</mat-label>
                  <textarea
                    matInput
                    rows="7"
                    formControlName="notes"
                    maxlength="1000"
                    placeholder="Enter patient diagnosis, reported symptoms, prescribed dosage, and recovery guidance..."
                  ></textarea>
                  <mat-hint align="end">
                    <span [class.text-danger]="(consultForm.get('notes')?.value?.length || 0) > 950">
                      {{ consultForm.get('notes')?.value?.length || 0 }} / 1000 characters
                    </span>
                  </mat-hint>
                </mat-form-field>

                <div class="action-footer" *ngIf="!isCompleted">
                  <button mat-button type="button" (click)="goBack()">Back to Queue</button>
                  <div class="right-actions">
                    <button mat-stroked-button color="primary" type="button" (click)="saveDraftManual()" [disabled]="saving">
                      <mat-icon>save</mat-icon> Save Draft
                    </button>
                    <button mat-flat-button color="primary" type="button" (click)="completeConsultation()" [disabled]="saving">
                      <mat-icon>task_alt</mat-icon> Complete & Finalize
                    </button>
                  </div>
                </div>

                <div class="action-footer" *ngIf="isCompleted">
                  <button mat-flat-button color="primary" (click)="goBack()">
                    <mat-icon>arrow_back</mat-icon> Return to Appointments Queue
                  </button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Side Column: Patient Timeline History -->
        <div class="side-history-col">
          <mat-card class="history-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>history_edu</mat-icon> Historical Consultations
              </mat-card-title>
            </mat-card-header>

            <mat-card-content class="history-content">
              <div *ngIf="history.length === 0" class="no-history-box">
                <mat-icon>folder_open</mat-icon>
                <p>No prior completed consultations on file for this patient.</p>
              </div>

              <div class="history-timeline" *ngIf="history.length > 0">
                <div class="timeline-entry" *ngFor="let item of history">
                  <div class="entry-header">
                    <span class="entry-date">{{ item.completedAt | date:'mediumDate' }}</span>
                    <span class="entry-doc">{{ item.doctorName }}</span>
                  </div>
                  <div class="entry-vitals" *ngIf="item.bloodPressure || item.temperature">
                    <span *ngIf="item.bloodPressure">BP: {{ item.bloodPressure }}</span>
                    <span *ngIf="item.temperature">Temp: {{ item.temperature }}°F</span>
                  </div>
                  <div class="entry-notes" *ngIf="item.notes">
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
    .sticky-patient-banner {
      position: sticky;
      top: 0;
      z-index: 100;
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 16px 20px;
      margin-bottom: 24px;
      box-shadow: var(--shadow-md);
      display: flex;
      align-items: center;
      gap: 16px;
      backdrop-filter: blur(8px);

      .banner-avatar {
        width: 48px;
        height: 48px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        font-weight: 800;
      }
      .banner-info {
        flex: 1;
        .banner-top {
          display: flex;
          align-items: center;
          gap: 12px;
          h3 { margin: 0; font-size: 18px; font-weight: 800; }
        }
        .banner-meta {
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 4px;
          .sep { margin: 0 6px; color: var(--border-color); }
        }
      }
      .autosave-status {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--text-muted);
        background: var(--surface-ground);
        padding: 6px 12px;
        border-radius: var(--radius-full);
        .sync-icon { font-size: 16px; width: 16px; height: 16px; }
        .spinning { animation: spin 1s infinite linear; color: var(--primary); }
      }
    }
    @keyframes spin { 100% { transform: rotate(360deg); } }

    .consultation-layout {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;
    }
    .main-form-col { flex: 2 1 540px; }
    .side-history-col { flex: 1 1 320px; }

    .completed-lock-card {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid var(--success);
      color: var(--text-main);
      padding: 16px;
      border-radius: var(--radius-lg);
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      mat-icon { color: var(--success); font-size: 28px; width: 28px; height: 28px; }
      p { margin: 2px 0 0; font-size: 12px; color: var(--text-muted); }
    }

    .vitals-row {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
      margin-top: 10px;
      .vital-input-group {
        flex: 1 1 240px;
        display: flex;
        flex-direction: column;
      }
    }
    .vital-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: var(--radius-sm);
      font-size: 11px;
      font-weight: 700;
      margin-top: -12px;
      margin-bottom: 12px;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }

      &.normal { background: var(--success-light); color: var(--success); }
      &.warning { background: var(--warning-light); color: var(--warning); }
      &.danger { background: var(--danger-light); color: var(--danger); }
    }

    .full-width-notes {
      width: 100%;
      margin-top: 8px;
    }
    .text-danger { color: var(--danger) !important; font-weight: 700; }

    .action-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 20px;
      .right-actions { display: flex; gap: 12px; }
    }

    /* History Timeline */
    .history-card { height: fit-content; }
    .history-content { padding: 16px 20px !important; }
    .no-history-box {
      text-align: center;
      padding: 32px 16px;
      color: var(--text-muted);
      mat-icon { font-size: 32px; width: 32px; height: 32px; margin-bottom: 8px; }
      p { margin: 0; font-size: 13px; }
    }
    .history-timeline {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .timeline-entry {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      .entry-header { display: flex; justify-content: space-between; font-weight: 600; }
      .entry-date { color: var(--primary); }
      .entry-doc { color: var(--text-muted); }
      .entry-vitals { color: var(--danger); font-weight: 700; display: flex; gap: 8px; }
      .entry-notes {
        background: var(--surface-ground);
        padding: 8px 12px;
        border-radius: var(--radius-sm);
        font-style: italic;
        color: var(--text-main);
      }
      mat-divider { margin-top: 12px; }
    }
  `]
})
export class ConsultationComponent implements OnInit, OnDestroy {
  appointmentId!: number;
  appointment?: Appointment;
  consultation?: Consultation;
  history: Consultation[] = [];

  consultForm: FormGroup;
  isCompleted = false;
  saving = false;
  autosaveStatus = 'Draft Synced';

  bpStatus: { label: string; type: string; icon: string } | null = null;
  tempStatus: { label: string; type: string; icon: string } | null = null;

  private autosaveTimer: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService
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

    // Auto-save draft every 30 seconds
    this.autosaveTimer = setInterval(() => {
      if (!this.isCompleted && this.consultForm.dirty && this.consultForm.valid) {
        this.autoSaveDraft();
      }
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.autosaveTimer) {
      clearInterval(this.autosaveTimer);
    }
  }

  loadAppointmentDetails(): void {
    this.apiService.getAppointmentById(this.appointmentId).subscribe({
      next: (appt) => {
        this.appointment = appt;
        this.isCompleted = (appt.status === 'COMPLETED');

        this.apiService.getConsultation(this.appointmentId).subscribe(c => {
          if (c) {
            this.consultation = c;
            this.consultForm.patchValue({
              bloodPressure: c.bloodPressure,
              temperature: c.temperature,
              notes: c.notes
            });
            this.evaluateVitals();
            if (c.isCompleted || this.isCompleted) {
              this.isCompleted = true;
              this.consultForm.disable();
            }
          }
        });

        this.apiService.getPatientConsultations(appt.patientId).subscribe(h => {
          this.history = h.filter(item => item.appointmentId !== this.appointmentId);
        });
      },
      error: () => {
        this.toast.error('Unable to retrieve appointment record');
        this.router.navigate(['/appointments']);
      }
    });
  }

  evaluateVitals(): void {
    // Evaluate Blood Pressure
    const bp = this.consultForm.get('bloodPressure')?.value;
    if (bp && bp.includes('/')) {
      const parts = bp.split('/');
      const sys = parseInt(parts[0], 10);
      const dia = parseInt(parts[1], 10);

      if (sys < 120 && dia < 80) {
        this.bpStatus = { label: 'Optimal BP (<120/80)', type: 'normal', icon: 'check_circle' };
      } else if (sys <= 139 || dia <= 89) {
        this.bpStatus = { label: 'Pre-Hypertension Warning', type: 'warning', icon: 'warning' };
      } else {
        this.bpStatus = { label: 'Hypertension Alert (High)', type: 'danger', icon: 'error' };
      }
    } else {
      this.bpStatus = null;
    }

    // Evaluate Temperature
    const temp = this.consultForm.get('temperature')?.value;
    if (temp) {
      if (temp >= 97.0 && temp <= 99.0) {
        this.tempStatus = { label: 'Normal Temperature', type: 'normal', icon: 'check_circle' };
      } else if (temp > 99.0 && temp <= 100.4) {
        this.tempStatus = { label: 'Low Grade Pyrexia', type: 'warning', icon: 'thermostat' };
      } else {
        this.tempStatus = { label: 'High Fever / Febrile', type: 'danger', icon: 'priority_high' };
      }
    } else {
      this.tempStatus = null;
    }
  }

  autoSaveDraft(): void {
    this.saving = true;
    this.autosaveStatus = 'Autosaving...';
    this.apiService.saveConsultationDraft(this.appointmentId, this.consultForm.value).subscribe({
      next: () => {
        this.saving = false;
        this.autosaveStatus = 'Saved just now';
        setTimeout(() => this.autosaveStatus = 'Draft Synced', 4000);
      },
      error: () => {
        this.saving = false;
        this.autosaveStatus = 'Sync error';
      }
    });
  }

  saveDraftManual(): void {
    if (this.consultForm.invalid) return;
    this.saving = true;
    this.apiService.saveConsultationDraft(this.appointmentId, this.consultForm.value).subscribe({
      next: () => {
        this.saving = false;
        this.toast.success('Consultation draft saved successfully');
        this.autosaveStatus = 'Saved just now';
      },
      error: (err) => {
        this.saving = false;
        this.toast.error(err.error?.message || 'Error saving draft');
      }
    });
  }

  completeConsultation(): void {
    if (this.consultForm.invalid) return;

    if (confirm('Complete and finalize consultation? This will mark the visit as COMPLETED and lock edits.')) {
      this.saving = true;
      this.apiService.completeConsultation(this.appointmentId, this.consultForm.value).subscribe({
        next: (res) => {
          this.saving = false;
          this.isCompleted = true;
          this.consultForm.disable();
          this.consultation = res;
          if (this.appointment) this.appointment.status = 'COMPLETED';
          this.toast.success('Consultation completed and locked into medical history!');
        },
        error: (err) => {
          this.saving = false;
          this.toast.error(err.error?.message || 'Error finalizing record');
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/appointments']);
  }
}
