import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Patient } from '../../core/models';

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
    MatProgressBarModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h2>Patient Directory & Registration</h2>
          <p>Register new outpatient profiles or search through historical clinical records</p>
        </div>
      </div>

      <!-- Registration Form (RECEPTIONIST/ADMIN) -->
      <mat-card class="form-card" *ngIf="canRegister">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>person_add_alt_1</mat-icon> Register Outpatient Record
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="patientForm" (ngSubmit)="onRegister()">
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Full Patient Name</mat-label>
                <input matInput formControlName="name" placeholder="e.g. Ramesh Chandra" />
                <mat-icon matPrefix>badge</mat-icon>
                <mat-error *ngIf="patientForm.get('name')?.hasError('required')">
                  Full name is required
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Gender</mat-label>
                <mat-select formControlName="gender">
                  <mat-option value="Male">Male</mat-option>
                  <mat-option value="Female">Female</mat-option>
                  <mat-option value="Other">Other</mat-option>
                </mat-select>
                <mat-icon matPrefix>wc</mat-icon>
                <mat-error *ngIf="patientForm.get('gender')?.hasError('required')">
                  Gender is required
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Age (0 - 120)</mat-label>
                <input matInput type="number" formControlName="age" min="0" max="120" />
                <mat-icon matPrefix>cake</mat-icon>
                <mat-error *ngIf="patientForm.get('age')?.hasError('required')">Age is required</mat-error>
                <mat-error *ngIf="patientForm.get('age')?.hasError('min') || patientForm.get('age')?.hasError('max')">
                  Age must be 0 - 120
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-col">
                <mat-label>Phone (10 digits)</mat-label>
                <input matInput formControlName="phone" placeholder="e.g. 9876543210" maxlength="10" />
                <mat-icon matPrefix>phone</mat-icon>
                <mat-error *ngIf="patientForm.get('phone')?.hasError('required')">Phone is required</mat-error>
                <mat-error *ngIf="patientForm.get('phone')?.hasError('pattern')">
                  Phone must be exactly 10 digits
                </mat-error>
              </mat-form-field>
            </div>

            <div class="actions-row">
              <button mat-button type="button" (click)="resetForm()">
                <mat-icon>restart_alt</mat-icon> Reset
              </button>
              <button mat-flat-button color="primary" type="submit" [disabled]="patientForm.invalid || submitting">
                <mat-icon>save</mat-icon> Save & Register Patient
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Patient Table with Debounced Search and Pagination -->
      <mat-card class="table-card">
        <mat-card-header class="table-header">
          <mat-card-title>
            <mat-icon>folder_shared</mat-icon> Active Patient Directory
          </mat-card-title>
          <div class="search-box">
            <mat-form-field appearance="outline" class="search-input">
              <mat-label>Search by Name or Phone</mat-label>
              <input matInput [value]="searchTerm" (input)="onSearchInput($event)" placeholder="Type to filter records..." />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
          </div>
        </mat-card-header>

        <mat-card-content>
          <table mat-table [dataSource]="patients" class="full-width">
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef> Patient ID </th>
              <td mat-cell *matCellDef="let p">
                <span class="id-tag">#{{ p.id }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef> Full Name </th>
              <td mat-cell *matCellDef="let p">
                <div class="patient-name-cell">
                  <div class="avatar-circle">{{ p.name.substring(0, 1).toUpperCase() }}</div>
                  <span class="patient-title">{{ p.name }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="gender">
              <th mat-header-cell *matHeaderCellDef> Gender </th>
              <td mat-cell *matCellDef="let p"> {{ p.gender }} </td>
            </ng-container>

            <ng-container matColumnDef="age">
              <th mat-header-cell *matHeaderCellDef> Age </th>
              <td mat-cell *matCellDef="let p"> {{ p.age }} yrs </td>
            </ng-container>

            <ng-container matColumnDef="phone">
              <th mat-header-cell *matHeaderCellDef> Phone Number </th>
              <td mat-cell *matCellDef="let p">
                <span class="phone-link">{{ p.phone }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef> Registered On </th>
              <td mat-cell *matCellDef="let p"> {{ p.createdAt | date:'mediumDate' }} </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>

            <!-- Friendly Empty State -->
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" [attr.colspan]="displayedColumns.length">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <mat-icon>person_search</mat-icon>
                  </div>
                  <h4>No Patient Profiles Found</h4>
                  <p>We couldn't find any outpatient records matching "{{ searchTerm }}". Try adjusting your search query or register a new patient above.</p>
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
      flex: 1 1 220px;
    }
    .actions-row {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 4px;
    }
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }
    .search-input {
      width: 300px;
    }
    .id-tag {
      font-weight: 600;
      font-size: 12px;
      color: var(--primary-color);
      background-color: var(--primary-light);
      padding: 3px 8px;
      border-radius: 6px;
    }
    .patient-name-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      .avatar-circle {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background-color: var(--primary-light);
        color: var(--primary-color);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 13px;
      }
      .patient-title {
        font-weight: 600;
        color: var(--text-main);
      }
    }
    .phone-link {
      font-family: monospace;
      font-size: 13px;
      color: var(--text-main);
    }
    .full-width {
      width: 100%;
    }
  `]
})
export class PatientsComponent implements OnInit {
  patientForm: FormGroup;
  patients: Patient[] = [];
  displayedColumns: string[] = ['id', 'name', 'gender', 'age', 'phone', 'createdAt'];

  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;
  searchTerm = '';
  submitting = false;

  private searchSubject = new Subject<string>();

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    private snackBar: MatSnackBar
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

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchSubject.next(input.value);
  }

  loadPatients(): void {
    this.apiService.searchPatients(this.searchTerm, this.pageIndex, this.pageSize).subscribe({
      next: (page) => {
        this.patients = page.content;
        this.totalElements = page.totalElements;
      },
      error: () => {
        this.snackBar.open('Failed to load patient records', 'Close', { duration: 3000 });
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadPatients();
  }

  onRegister(): void {
    if (this.patientForm.invalid) return;

    this.submitting = true;
    this.apiService.registerPatient(this.patientForm.value).subscribe({
      next: (res) => {
        this.submitting = false;
        this.snackBar.open(`Patient "${res.name}" registered successfully!`, 'Close', { duration: 3500 });
        this.resetForm();
        this.loadPatients();
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to register patient';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  resetForm(): void {
    this.patientForm.reset({ gender: 'Male' });
  }
}
