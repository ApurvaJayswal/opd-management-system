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
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Patient, Consultation } from '../../core/models';

@Component({
  selector: 'app-patients',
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
    MatPaginatorModule,
    MatIconModule,
    MatTooltipModule,
    MatDividerModule
  ],
  template: `
    <div class="container">
      <!-- Header Card -->
      <div class="glass-header-card">
        <div>
          <h2>Patient Profiles & Clinical Registry</h2>
          <p>Register new outpatients, manage health records, and access historical visits.</p>
        </div>
        <button mat-flat-button color="primary" class="action-header-btn" *ngIf="canRegister" (click)="toggleRegisterCard()">
          <mat-icon>{{ showRegisterForm ? 'remove' : 'add' }}</mat-icon>
          <span>{{ showRegisterForm ? 'Close Form' : 'Register New Patient' }}</span>
        </button>
      </div>

      <!-- Registration Form (Collapsible/Polished) -->
      <mat-card class="form-card" *ngIf="canRegister && showRegisterForm" [class.shake-on-error]="formSubmitted && patientForm.invalid">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>person_add</mat-icon> New Patient Registration
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="patientForm" (ngSubmit)="onRegister()">
            <div class="form-grid">
              <!-- Name with Inline Success Indicator -->
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Full Name</mat-label>
                <input matInput formControlName="name" placeholder="e.g. Ramesh Chandra" />
                <mat-icon matSuffix class="valid-check" *ngIf="patientForm.get('name')?.valid && patientForm.get('name')?.dirty">check_circle</mat-icon>
                <mat-error *ngIf="patientForm.get('name')?.hasError('required')">Name is required</mat-error>
              </mat-form-field>

              <!-- Gender -->
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Gender</mat-label>
                <mat-select formControlName="gender">
                  <mat-option value="Male">Male</mat-option>
                  <mat-option value="Female">Female</mat-option>
                  <mat-option value="Other">Other</mat-option>
                </mat-select>
                <mat-error *ngIf="patientForm.get('gender')?.hasError('required')">Gender is required</mat-error>
              </mat-form-field>

              <!-- Age -->
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Age (0-120)</mat-label>
                <input matInput type="number" formControlName="age" min="0" max="120" />
                <mat-icon matSuffix class="valid-check" *ngIf="patientForm.get('age')?.valid && patientForm.get('age')?.dirty">check_circle</mat-icon>
                <mat-error *ngIf="patientForm.get('age')?.hasError('required')">Age is required</mat-error>
                <mat-error *ngIf="patientForm.get('age')?.hasError('min') || patientForm.get('age')?.hasError('max')">Age must be between 0 and 120</mat-error>
              </mat-form-field>

              <!-- Phone with auto-clean / validation -->
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Phone Number (10 digits)</mat-label>
                <input matInput formControlName="phone" (input)="onPhoneInput($event)" placeholder="9876543210" maxlength="10" />
                <mat-icon matSuffix class="valid-check" *ngIf="patientForm.get('phone')?.valid && patientForm.get('phone')?.dirty">check_circle</mat-icon>
                <mat-error *ngIf="patientForm.get('phone')?.hasError('required')">Phone is required</mat-error>
                <mat-error *ngIf="patientForm.get('phone')?.hasError('pattern')">Must be exactly 10 digits</mat-error>
              </mat-form-field>
            </div>

            <div class="form-actions">
              <button mat-button type="button" (click)="resetForm()">Clear</button>
              <button mat-flat-button color="primary" type="submit" [disabled]="patientForm.invalid || submitting">
                <mat-icon>check</mat-icon> Save & Register
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Patient Table Card -->
      <mat-card class="table-card">
        <div class="table-toolbar">
          <div class="search-box-wrap">
            <mat-icon>search</mat-icon>
            <input
              type="text"
              [value]="searchTerm"
              (input)="onSearchInput($event)"
              placeholder="Search patients by name or 10-digit phone..."
              class="search-input"
            />
            <span class="search-count" *ngIf="!loading">{{ totalElements }} records</span>
          </div>
        </div>

        <!-- Skeleton Loading State -->
        <div class="skeleton-table-wrap" *ngIf="loading">
          <div class="skeleton-row" *ngFor="let i of [1,2,3,4,5]">
            <div class="skeleton id-skel"></div>
            <div class="skeleton name-skel"></div>
            <div class="skeleton gen-skel"></div>
            <div class="skeleton phone-skel"></div>
            <div class="skeleton date-skel"></div>
          </div>
        </div>

        <!-- Actual Material Table -->
        <div class="table-responsive" *ngIf="!loading">
          <table mat-table [dataSource]="patients" class="mat-mdc-table">
            <!-- ID -->
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef> ID </th>
              <td mat-cell *matCellDef="let p">
                <span class="patient-id-chip">#{{ p.id }}</span>
              </td>
            </ng-container>

            <!-- Name with Avatar Circle -->
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef> Patient Name </th>
              <td mat-cell *matCellDef="let p">
                <div class="patient-cell">
                  <div class="patient-avatar-circle" [style.background-color]="getAvatarBg(p.name)">
                    {{ p.name.substring(0, 1).toUpperCase() }}
                  </div>
                  <div class="name-info">
                    <span class="patient-name">{{ p.name }}</span>
                    <span class="patient-sub">{{ p.gender }}, {{ p.age }} years</span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Gender & Age -->
            <ng-container matColumnDef="gender">
              <th mat-header-cell *matHeaderCellDef> Demographics </th>
              <td mat-cell *matCellDef="let p">{{ p.gender }}, {{ p.age }} yrs</td>
            </ng-container>

            <!-- Phone -->
            <ng-container matColumnDef="phone">
              <th mat-header-cell *matHeaderCellDef> Contact </th>
              <td mat-cell *matCellDef="let p">
                <span class="phone-text">{{ p.phone }}</span>
              </td>
            </ng-container>

            <!-- Registered Date -->
            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef> Joined </th>
              <td mat-cell *matCellDef="let p">{{ p.createdAt | date:'mediumDate' }}</td>
            </ng-container>

            <!-- Actions -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="text-right"> Actions </th>
              <td mat-cell *matCellDef="let p" class="text-right" (click)="$event.stopPropagation()">
                <button mat-icon-button color="primary" (click)="openDrawer(p)" matTooltip="View Quick Details">
                  <mat-icon>visibility</mat-icon>
                </button>
                <button mat-icon-button color="accent" (click)="bookForPatient(p)" matTooltip="Book Appointment">
                  <mat-icon>event</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" (click)="openDrawer(row)"></tr>

            <!-- Friendly Empty State -->
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" [attr.colspan]="displayedColumns.length">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <mat-icon>person_search</mat-icon>
                  </div>
                  <h4>No Patient Profiles Matching</h4>
                  <p>We couldn't locate any patient with criteria "{{ searchTerm }}". Clear search or register a new record.</p>
                </div>
              </td>
            </tr>
          </table>

          <mat-paginator
            [length]="totalElements"
            [pageSize]="pageSize"
            [pageSizeOptions]="[5, 10, 20]"
            (page)="onPageChange($event)"
            showFirstLastButtons>
          </mat-paginator>
        </div>
      </mat-card>

      <!-- Patient Quick-View Drawer (Right-side slide over) -->
      <div class="drawer-backdrop" *ngIf="selectedPatient" (click)="closeDrawer()"></div>
      <aside class="patient-drawer" [class.open]="selectedPatient" *ngIf="selectedPatient">
        <div class="drawer-header">
          <div class="drawer-title-group">
            <h3>Patient Overview</h3>
            <span class="drawer-sub">Medical Record #{{ selectedPatient.id }}</span>
          </div>
          <button mat-icon-button (click)="closeDrawer()" aria-label="Close drawer">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <div class="drawer-body">
          <div class="drawer-profile-card">
            <div class="large-avatar" [style.background-color]="getAvatarBg(selectedPatient.name)">
              {{ selectedPatient.name.substring(0, 1).toUpperCase() }}
            </div>
            <h4>{{ selectedPatient.name }}</h4>
            <div class="tags-row">
              <span class="profile-tag">{{ selectedPatient.gender }}</span>
              <span class="profile-tag">{{ selectedPatient.age }} Years Old</span>
            </div>
          </div>

          <div class="detail-section">
            <div class="detail-item">
              <span class="d-label">Contact Number</span>
              <span class="d-val">{{ selectedPatient.phone }}</span>
            </div>
            <div class="detail-item">
              <span class="d-label">Registered Date</span>
              <span class="d-val">{{ selectedPatient.createdAt | date:'mediumDate' }}</span>
            </div>
            <div class="detail-item">
              <span class="d-label">Total Completed Visits</span>
              <span class="d-val font-bold">{{ drawerHistory.length }} recorded</span>
            </div>
          </div>

          <mat-divider class="my-4"></mat-divider>

          <!-- Past Visits History list in drawer -->
          <div class="history-section">
            <h5>Consultation History</h5>
            <div class="history-list" *ngIf="drawerHistory.length > 0">
              <div class="history-card" *ngFor="let item of drawerHistory">
                <div class="h-top">
                  <span class="h-date">{{ item.completedAt | date:'mediumDate' }}</span>
                  <span class="h-doc">{{ item.doctorName }}</span>
                </div>
                <div class="h-vitals">
                  <span *ngIf="item.bloodPressure">BP: {{ item.bloodPressure }}</span>
                  <span *ngIf="item.temperature">Temp: {{ item.temperature }}°F</span>
                </div>
                <p class="h-notes" *ngIf="item.notes">"{{ item.notes }}"</p>
              </div>
            </div>
            <div class="no-history" *ngIf="drawerHistory.length === 0">
              No previous completed visits on file.
            </div>
          </div>
        </div>

        <div class="drawer-footer">
          <button mat-flat-button color="primary" class="full-width-btn" (click)="bookForPatient(selectedPatient)">
            <mat-icon>calendar_month</mat-icon> Book New Appointment
          </button>
        </div>
      </aside>
    </div>
  `,
  styles: [`
    .action-header-btn {
      border-radius: var(--radius-md) !important;
      font-weight: 600 !important;
      gap: 6px;
    }
    .form-card {
      margin-bottom: 24px;
      animation: fadeIn 0.3s ease;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-top: 8px;
    }
    .valid-check {
      color: var(--success);
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 12px;
    }
    .table-toolbar {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .search-box-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface-ground);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      padding: 6px 16px;
      width: 100%;
      max-width: 440px;
      mat-icon { color: var(--text-muted); font-size: 20px; width: 20px; height: 20px; }
      .search-input {
        flex: 1;
        background: transparent;
        border: none;
        outline: none;
        font-size: 13px;
        color: var(--text-main);
        font-family: inherit;
      }
      .search-count {
        font-size: 11px;
        color: var(--text-muted);
        font-weight: 600;
      }
    }
    .table-responsive {
      overflow-x: auto;
    }
    .patient-id-chip {
      font-weight: 700;
      font-size: 11px;
      color: var(--primary);
      background: var(--primary-light);
      padding: 2px 8px;
      border-radius: var(--radius-sm);
    }
    .patient-cell {
      display: flex;
      align-items: center;
      gap: 12px;
      .patient-avatar-circle {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 13px;
      }
      .name-info {
        display: flex;
        flex-direction: column;
        .patient-name { font-weight: 600; font-size: 14px; color: var(--text-main); }
        .patient-sub { font-size: 11px; color: var(--text-muted); }
      }
    }
    .phone-text {
      font-family: monospace;
      font-size: 13px;
      letter-spacing: 0.05em;
    }
    .text-right { text-align: right; }

    /* Skeleton Loading Rows */
    .skeleton-table-wrap {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .skeleton-row {
      display: flex;
      align-items: center;
      gap: 20px;
      .id-skel { width: 50px; height: 20px; }
      .name-skel { width: 200px; height: 24px; }
      .gen-skel { width: 120px; height: 20px; }
      .phone-skel { width: 140px; height: 20px; }
      .date-skel { width: 100px; height: 20px; margin-left: auto; }
    }

    /* Drawer Styles */
    .drawer-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(2px);
      z-index: 10000;
      animation: fadeIn 0.2s ease;
    }
    .patient-drawer {
      position: fixed;
      top: 0;
      right: 0;
      width: 420px;
      max-width: 90vw;
      height: 100vh;
      background: var(--card-bg);
      border-left: 1px solid var(--border-color);
      box-shadow: -10px 0 30px rgba(0,0,0,0.15);
      z-index: 10001;
      display: flex;
      flex-direction: column;
      transform: translateX(100%);
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      &.open { transform: translateX(0); }
    }
    .drawer-header {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      h3 { margin: 0; font-size: 17px; font-weight: 700; }
      .drawer-sub { font-size: 12px; color: var(--text-muted); }
    }
    .drawer-body {
      padding: 20px;
      flex: 1;
      overflow-y: auto;
    }
    .drawer-profile-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      background: var(--surface-ground);
      border-radius: var(--radius-lg);
      margin-bottom: 20px;
      .large-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        font-weight: 800;
        margin-bottom: 10px;
      }
      h4 { margin: 0 0 8px; font-size: 18px; font-weight: 700; }
      .tags-row {
        display: flex;
        gap: 8px;
        .profile-tag {
          font-size: 11px;
          font-weight: 600;
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          padding: 2px 10px;
          border-radius: var(--radius-full);
          color: var(--text-muted);
        }
      }
    }
    .detail-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
      .detail-item {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        .d-label { color: var(--text-muted); }
        .d-val { font-weight: 600; color: var(--text-main); }
        .font-bold { font-weight: 700; color: var(--primary); }
      }
    }
    .history-section {
      h5 {
        margin: 0 0 12px;
        font-size: 14px;
        font-weight: 700;
        color: var(--text-main);
      }
      .history-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .history-card {
        background: var(--surface-ground);
        border: 1px solid var(--border-color);
        padding: 12px;
        border-radius: var(--radius-md);
        font-size: 12px;
        .h-top { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 4px; }
        .h-date { color: var(--primary); }
        .h-vitals { color: var(--danger); font-weight: 600; margin-bottom: 4px; display: flex; gap: 8px; }
        .h-notes { margin: 0; font-style: italic; color: var(--text-muted); }
      }
      .no-history {
        color: var(--text-muted);
        font-style: italic;
        font-size: 13px;
      }
    }
    .drawer-footer {
      padding: 16px 20px;
      border-top: 1px solid var(--border-color);
      .full-width-btn {
        width: 100%;
        height: 44px !important;
        font-weight: 600 !important;
        border-radius: var(--radius-md) !important;
      }
    }
  `]
})
export class PatientsComponent implements OnInit {
  patientForm: FormGroup;
  patients: Patient[] = [];
  displayedColumns: string[] = ['id', 'name', 'gender', 'phone', 'createdAt', 'actions'];

  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;
  searchTerm = '';
  loading = false;
  submitting = false;
  formSubmitted = false;
  showRegisterForm = false;

  selectedPatient: Patient | null = null;
  drawerHistory: Consultation[] = [];

  private searchSubject = new Subject<string>();

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    private toast: ToastService,
    private router: Router
  ) {
    this.patientForm = this.fb.group({
      name: ['', Validators.required],
      gender: ['Male', Validators.required],
      age: [null, [Validators.required, Validators.min(0), Validators.max(120)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
    });
  }

  get canRegister(): boolean {
    return this.authService.hasRole(['RECEPTIONIST', 'ADMIN']);
  }

  ngOnInit(): void {
    this.loadPatients();

    this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchTerm = term;
      this.pageIndex = 0;
      this.loadPatients();
    });
  }

  toggleRegisterCard(): void {
    this.showRegisterForm = !this.showRegisterForm;
  }

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchSubject.next(input.value);
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
    this.patientForm.patchValue({ phone: input.value }, { emitEvent: false });
  }

  loadPatients(): void {
    this.loading = true;
    this.apiService.searchPatients(this.searchTerm, this.pageIndex, this.pageSize).subscribe({
      next: (page) => {
        this.patients = page.content;
        this.totalElements = page.totalElements;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to retrieve patient registry');
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadPatients();
  }

  onRegister(): void {
    this.formSubmitted = true;
    if (this.patientForm.invalid) return;

    this.submitting = true;
    this.apiService.registerPatient(this.patientForm.value).subscribe({
      next: (res) => {
        this.submitting = false;
        this.formSubmitted = false;
        this.toast.success(`Patient "${res.name}" registered successfully!`);
        this.resetForm();
        this.showRegisterForm = false;
        this.loadPatients();
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to register patient';
        this.toast.error(msg);
      }
    });
  }

  resetForm(): void {
    this.patientForm.reset({ gender: 'Male' });
    this.formSubmitted = false;
  }

  openDrawer(p: Patient): void {
    this.selectedPatient = p;
    if (p.id) {
      this.apiService.getPatientConsultations(p.id).subscribe({
        next: (hist) => this.drawerHistory = hist,
        error: () => this.drawerHistory = []
      });
    }
  }

  closeDrawer(): void {
    this.selectedPatient = null;
    this.drawerHistory = [];
  }

  bookForPatient(p: Patient): void {
    this.closeDrawer();
    this.router.navigate(['/appointments'], { state: { preselectPatientId: p.id } });
  }

  getAvatarBg(name: string): string {
    const colors = ['#0284c7', '#0d9488', '#e11d48', '#d97706', '#7c3aed', '#4f46e5'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[Math.abs(hash) % colors.length];
  }
}
