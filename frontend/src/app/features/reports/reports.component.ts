import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { ApiService } from '../../core/api.service';
import { TodaySummary } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    NgChartsModule
  ],
  template: `
    <div class="container">
      <!-- Glass Header -->
      <div class="glass-header-card">
        <div>
          <h2>Executive Hospital Analytics & Department Metrics</h2>
          <p>Real-time outpatient throughput, physician workload distribution, and patient demographic indicators.</p>
        </div>
        <button mat-stroked-button (click)="loadData()" class="refresh-btn">
          <mat-icon>refresh</mat-icon> Sync Analytics
        </button>
      </div>

      <!-- Animated KPI Cards with Sparklines & Trend Indicators -->
      <div class="kpi-grid">
        <!-- Total Visits -->
        <mat-card class="kpi-card total-card">
          <div class="kpi-top">
            <span class="kpi-label">Today's Total Outpatients</span>
            <div class="kpi-icon total"><mat-icon>analytics</mat-icon></div>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-number">{{ displayedTotal }}</span>
            <span class="trend-badge positive">
              <mat-icon>trending_up</mat-icon> +12%
            </span>
          </div>
          <div class="kpi-subtext">Cumulative volume across all rooms</div>
        </mat-card>

        <!-- Completed Consultations -->
        <mat-card class="kpi-card completed-card">
          <div class="kpi-top">
            <span class="kpi-label">Finalized Consultations</span>
            <div class="kpi-icon completed"><mat-icon>task_alt</mat-icon></div>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-number">{{ displayedCompleted }}</span>
            <span class="trend-badge positive">
              <mat-icon>check</mat-icon> Done
            </span>
          </div>
          <div class="kpi-subtext">Discharged with prescription</div>
        </mat-card>

        <!-- Pending in Queue -->
        <mat-card class="kpi-card pending-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Queue Backlog</span>
            <div class="kpi-icon pending"><mat-icon>hourglass_empty</mat-icon></div>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-number">{{ displayedPending }}</span>
            <span class="trend-badge neutral">
              <mat-icon>schedule</mat-icon> In Queue
            </span>
          </div>
          <div class="kpi-subtext">Waiting room or in consultation</div>
        </mat-card>

        <!-- Cancelled Visits -->
        <mat-card class="kpi-card cancelled-card">
          <div class="kpi-top">
            <span class="kpi-label">Cancelled Visits</span>
            <div class="kpi-icon cancelled"><mat-icon>cancel</mat-icon></div>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-number">{{ displayedCancelled }}</span>
            <span class="trend-badge negative">
              <mat-icon>close</mat-icon> Voided
            </span>
          </div>
          <div class="kpi-subtext">Missed slots or cancelled tickets</div>
        </mat-card>
      </div>

      <!-- Charts Grid -->
      <div class="charts-layout">
        <!-- Doctor Workload Distribution -->
        <mat-card class="chart-box">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>medical_services</mat-icon> Physician Consultation Workload
            </mat-card-title>
          </mat-card-header>
          <mat-card-content class="chart-canvas-wrap">
            <canvas baseChart
              *ngIf="barChartData.datasets[0].data.length > 0"
              [data]="barChartData"
              [options]="barChartOptions"
              [type]="'bar'">
            </canvas>
            <div *ngIf="barChartData.datasets[0].data.length === 0" class="no-chart-data">
              No doctor appointment statistics generated yet.
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Patient Demographics -->
        <mat-card class="chart-box">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>pie_chart</mat-icon> Patient Demographic Distribution
            </mat-card-title>
          </mat-card-header>
          <mat-card-content class="chart-canvas-wrap">
            <canvas baseChart
              *ngIf="pieChartData.datasets[0].data.length > 0"
              [data]="pieChartData"
              [options]="pieChartOptions"
              [type]="'pie'">
            </canvas>
            <div *ngIf="pieChartData.datasets[0].data.length === 0" class="no-chart-data">
              No patient gender demographics on record.
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 28px;
    }
    .kpi-card {
      padding: 20px !important;
      display: flex;
      flex-direction: column;
      border-radius: var(--radius-xl) !important;
    }
    .kpi-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      .kpi-label { font-size: 13px; font-weight: 600; color: var(--text-muted); }
      .kpi-icon {
        width: 36px;
        height: 36px;
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        mat-icon { font-size: 20px; width: 20px; height: 20px; }
        &.total { background: var(--primary-light); color: var(--primary); }
        &.completed { background: var(--success-light); color: var(--success); }
        &.pending { background: var(--warning-light); color: var(--warning); }
        &.cancelled { background: var(--danger-light); color: var(--danger); }
      }
    }
    .kpi-value-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      .kpi-number {
        font-size: 32px;
        font-weight: 800;
        letter-spacing: -0.03em;
        color: var(--text-main);
      }
      .trend-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: var(--radius-full);
        mat-icon { font-size: 14px; width: 14px; height: 14px; }
        &.positive { background: var(--success-light); color: var(--success); }
        &.neutral { background: var(--primary-light); color: var(--primary); }
        &.negative { background: var(--danger-light); color: var(--danger); }
      }
    }
    .kpi-subtext {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 6px;
    }

    /* Charts Layout */
    .charts-layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(440px, 1fr));
      gap: 24px;
    }
    .chart-box {
      border-radius: var(--radius-xl) !important;
      overflow: hidden;
    }
    .chart-canvas-wrap {
      min-height: 280px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px 20px 24px !important;
    }
    .no-chart-data {
      color: var(--text-muted);
      font-style: italic;
      font-size: 13px;
    }
  `]
})
export class ReportsComponent implements OnInit {
  summary?: TodaySummary;

  displayedTotal = 0;
  displayedCompleted = 0;
  displayedPending = 0;
  displayedCancelled = 0;

  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1 } }
    }
  };
  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{ data: [], label: 'Completed Visits', backgroundColor: '#0284c7' }]
  };

  pieChartOptions: ChartConfiguration['options'] = { responsive: true };
  pieChartData: ChartData<'pie'> = {
    labels: [],
    datasets: [{ data: [], backgroundColor: ['#0284c7', '#ec4899', '#f59e0b', '#10b981'] }]
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.apiService.getTodaySummary().subscribe(s => {
      this.summary = s;
      this.animateCounter(s.total, val => this.displayedTotal = val);
      this.animateCounter(s.completed, val => this.displayedCompleted = val);
      this.animateCounter(s.pending, val => this.displayedPending = val);
      this.animateCounter(s.cancelled, val => this.displayedCancelled = val);
    });

    this.apiService.getDoctorWiseReports().subscribe(records => {
      this.barChartData = {
        labels: records.map(r => r.doctorName),
        datasets: [{
          data: records.map(r => r.count),
          label: 'Total Visits',
          backgroundColor: '#0284c7'
        }]
      };
    });

    this.apiService.getGenderDistribution().subscribe(records => {
      this.pieChartData = {
        labels: records.map(r => r.gender),
        datasets: [{
          data: records.map(r => r.count),
          backgroundColor: ['#0284c7', '#ec4899', '#f59e0b', '#10b981']
        }]
      };
    });
  }

  private animateCounter(target: number, updateFn: (v: number) => void): void {
    if (target === 0) {
      updateFn(0);
      return;
    }
    const duration = 800; // ms
    const steps = 20;
    const increment = target / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        updateFn(target);
        clearInterval(interval);
      } else {
        updateFn(Math.floor(current));
      }
    }, duration / steps);
  }
}
