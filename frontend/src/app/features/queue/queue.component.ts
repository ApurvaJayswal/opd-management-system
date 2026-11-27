import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';
import { Appointment } from '../../core/models';

interface DoctorQueueGroup {
  doctorId: number;
  doctorName: string;
  nowServing?: Appointment;
  nextUp?: Appointment;
  waitingList: Appointment[];
  completedCount: number;
}

@Component({
  selector: 'app-queue-board',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="container">
      <div class="glass-header-card">
        <div>
          <h2>Live OPD Token Queue Board</h2>
          <p>Real-time department queue tokens. Auto-syncs every 15 seconds.</p>
        </div>
        <div class="header-actions">
          <div class="refresh-indicator">
            <span class="pulse"></span>
            <span>Live Auto-Syncing</span>
          </div>
          <button mat-stroked-button (click)="loadQueue()" class="refresh-btn">
            <mat-icon>refresh</mat-icon> Refresh Now
          </button>
        </div>
      </div>

      <!-- Queue Cards per Doctor -->
      <div class="doctor-queue-grid">
        <mat-card *ngFor="let group of doctorQueues()" class="doctor-queue-card">
          <mat-card-header class="doc-header">
            <div class="doc-avatar">
              <mat-icon>medical_services</mat-icon>
            </div>
            <div class="doc-title-group">
              <mat-card-title>{{ group.doctorName }}</mat-card-title>
              <mat-card-subtitle>Completed: {{ group.completedCount }} patients today</mat-card-subtitle>
            </div>
          </mat-card-header>

          <mat-card-content class="queue-content">
            <!-- Now Serving Ticket -->
            <div class="ticket-box now-serving">
              <div class="ticket-label">
                <mat-icon>campaign</mat-icon> NOW SERVING
              </div>
              <div *ngIf="group.nowServing" class="patient-ticket">
                <div class="token-num">Token #{{ group.nowServing.id }}</div>
                <div class="p-name">{{ group.nowServing.patientName }}</div>
                <div class="p-meta">{{ group.nowServing.patientGender }}, {{ group.nowServing.patientAge }} yrs</div>
                <button mat-flat-button color="primary" class="consult-btn" (click)="openConsult(group.nowServing)">
                  Open Consultation
                </button>
              </div>
              <div *ngIf="!group.nowServing" class="empty-ticket">
                No active consultation in progress
              </div>
            </div>

            <!-- Next Up Ticket -->
            <div class="ticket-box next-up">
              <div class="ticket-label">
                <mat-icon>arrow_circle_right</mat-icon> NEXT IN LINE
              </div>
              <div *ngIf="group.nextUp" class="patient-ticket">
                <div class="token-num">Token #{{ group.nextUp.id }}</div>
                <div class="p-name">{{ group.nextUp.patientName }}</div>
                <div class="p-meta">Scheduled: {{ group.nextUp.dateTime | date:'shortTime' }}</div>
              </div>
              <div *ngIf="!group.nextUp" class="empty-ticket">
                No next patient in queue
              </div>
            </div>

            <!-- Waiting Queue -->
            <div class="waiting-section">
              <div class="section-title">WAITING LIST ({{ group.waitingList.length }})</div>
              <div *ngIf="group.waitingList.length === 0" class="empty-waiting">
                Waiting room clear for this room.
              </div>
              <div class="waiting-chips" *ngIf="group.waitingList.length > 0">
                <div *ngFor="let item of group.waitingList" class="waiting-item">
                  <span class="token-badge">#{{ item.id }}</span>
                  <span class="w-name">{{ item.patientName }}</span>
                  <span class="w-time">{{ item.dateTime | date:'shortTime' }}</span>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .refresh-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 600;
      color: var(--success);
      background: var(--surface-ground);
      padding: 6px 12px;
      border-radius: var(--radius-full);
      border: 1px solid var(--border-color);

      .pulse {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--success);
        box-shadow: 0 0 6px var(--success);
      }
    }
    .doctor-queue-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 24px;
    }
    .doctor-queue-card {
      border-radius: var(--radius-xl) !important;
      overflow: hidden;
    }
    .doc-header {
      background: var(--surface-ground);
      padding: 16px 20px !important;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid var(--border-color);
      .doc-avatar {
        width: 44px;
        height: 44px;
        border-radius: var(--radius-md);
        background: var(--primary-light);
        color: var(--primary);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .doc-title-group {
        display: flex;
        flex-direction: column;
        mat-card-title { font-size: 16px !important; font-weight: 700 !important; }
        mat-card-subtitle { font-size: 12px !important; color: var(--text-muted) !important; }
      }
    }
    .queue-content {
      padding: 20px !important;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .ticket-box {
      border-radius: var(--radius-lg);
      padding: 16px;
      border: 1px solid var(--border-color);
      &.now-serving {
        background: linear-gradient(135deg, rgba(2, 132, 199, 0.08) 0%, rgba(2, 132, 199, 0.02) 100%);
        border-color: rgba(2, 132, 199, 0.3);
        .ticket-label { color: var(--primary); }
      }
      &.next-up {
        background: var(--surface-ground);
        .ticket-label { color: var(--text-muted); }
      }
    }
    .ticket-label {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 10px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }
    .patient-ticket {
      display: flex;
      flex-direction: column;
      gap: 4px;
      .token-num {
        font-size: 18px;
        font-weight: 800;
        color: var(--text-main);
      }
      .p-name {
        font-size: 15px;
        font-weight: 600;
      }
      .p-meta {
        font-size: 12px;
        color: var(--text-muted);
      }
      .consult-btn {
        margin-top: 10px;
        height: 36px !important;
        font-size: 13px !important;
        border-radius: var(--radius-md) !important;
      }
    }
    .empty-ticket {
      font-size: 13px;
      color: var(--text-muted);
      font-style: italic;
    }
    .waiting-section {
      .section-title {
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
        letter-spacing: 0.05em;
        margin-bottom: 8px;
      }
      .empty-waiting {
        font-size: 12px;
        color: var(--text-muted);
        font-style: italic;
      }
      .waiting-chips {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .waiting-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--surface-ground);
        padding: 8px 12px;
        border-radius: var(--radius-md);
        font-size: 13px;
        .token-badge {
          font-weight: 700;
          color: var(--primary);
        }
        .w-name { font-weight: 500; }
        .w-time { font-size: 11px; color: var(--text-muted); }
      }
    }
  `]
})
export class QueueBoardComponent implements OnInit, OnDestroy {
  doctorQueues = signal<DoctorQueueGroup[]>([]);
  private intervalId: any;

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.loadQueue();
    // Auto-refresh every 15 seconds
    this.intervalId = setInterval(() => {
      this.loadQueue();
    }, 15000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  loadQueue(): void {
    this.apiService.getTodayAppointments().subscribe({
      next: (appts) => {
        // Group by doctor
        const groups: { [key: number]: DoctorQueueGroup } = {};

        appts.forEach(a => {
          if (!groups[a.doctorId]) {
            groups[a.doctorId] = {
              doctorId: a.doctorId,
              doctorName: a.doctorName || 'Doctor',
              waitingList: [],
              completedCount: 0
            };
          }

          if (a.status === 'COMPLETED') {
            groups[a.doctorId].completedCount++;
          } else if (a.status === 'BOOKED') {
            if (!groups[a.doctorId].nowServing) {
              groups[a.doctorId].nowServing = a;
            } else if (!groups[a.doctorId].nextUp) {
              groups[a.doctorId].nextUp = a;
            } else {
              groups[a.doctorId].waitingList.push(a);
            }
          }
        });

        this.doctorQueues.set(Object.values(groups));
      },
      error: () => {}
    });
  }

  openConsult(appt: Appointment): void {
    this.router.navigate(['/consultation', appt.id]);
  }
}
