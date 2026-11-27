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
      <div class="page-header">
        <h2>Executive OPD Analytics & Reports</h2>
        <p>Real-time outpatient departmental metrics, doctor loads, and demographic breakdowns</p>
      </div>

      <!-- KPI Summary Cards -->
      <div class="metrics-grid">
        <mat-card class="metric-card total">
          <div class="card-icon"><mat-icon>assessment</mat-icon></div>
          <div class="card-content">
            <span class="label">Today's Total Visits</span>
            <span class="value">{{ summary?.total || 0 }}</span>
          </div>
        </mat-card>

        <mat-card class="metric-card completed">
          <div class="card-icon"><mat-icon>task_alt</mat-icon></div>
          <div class="card-content">
            <span class="label">Completed Consultations</span>
            <span class="value">{{ summary?.completed || 0 }}</span>
          </div>
        </mat-card>

        <mat-card class="metric-card pending">
          <div class="card-icon"><mat-icon>hourglass_top</mat-icon></div>
          <div class="card-content">
            <span class="label">Pending in Queue</span>
            <span class="value">{{ summary?.pending || 0 }}</span>
          </div>
        </mat-card>

        <mat-card class="metric-card cancelled">
          <div class="card-icon"><mat-icon>cancel</mat-icon></div>
          <div class="card-content">
            <span class="label">Cancelled Visits</span>
            <span class="value">{{ summary?.cancelled || 0 }}</span>
          </div>
        </mat-card>
      </div>

      <!-- Charts Section -->
      <div class="charts-grid">
        <!-- Bar Chart: Doctor-wise Appointments -->
        <mat-card class="chart-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>medical_services</mat-icon> Doctor-wise Workload Distribution
            </mat-card-title>
          </mat-card-header>
          <mat-card-content class="chart-wrapper">
            <canvas baseChart
                    *ngIf="barChartData.datasets[0].data.length > 0"
                    [data]="barChartData"
                    [options]="barChartOptions"
                    [type]="'bar'">
            </canvas>
            <div *ngIf="barChartData.datasets[0].data.length === 0" class="no-data">
              No doctor appointment data recorded yet.
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Pie Chart: Gender Distribution -->
        <mat-card class="chart-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>pie_chart</mat-icon> Patient Gender Demographics
            </mat-card-title>
          </mat-card-header>
          <mat-card-content class="chart-wrapper">
            <canvas baseChart
                    *ngIf="pieChartData.datasets[0].data.length > 0"
                    [data]="pieChartData"
                    [options]="pieChartOptions"
                    [type]="'pie'">
            </canvas>
            <div *ngIf="pieChartData.datasets[0].data.length === 0" class="no-data">
              No patient demographic records found.
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 28px;
    }
    .metric-card {
      display: flex;
      flex-direction: row;
      align-items: center;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);

      .card-icon {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        mat-icon {
          font-size: 28px;
          height: 28px;
          width: 28px;
        }
      }
      .card-content {
        display: flex;
        flex-direction: column;
        .label {
          font-size: 13px;
          color: #666;
          font-weight: 500;
        }
        .value {
          font-size: 26px;
          font-weight: 700;
          color: #222;
          margin-top: 4px;
        }
      }

      &.total {
        border-bottom: 4px solid #3f51b5;
        .card-icon { background: #e8eaf6; color: #3f51b5; }
      }
      &.completed {
        border-bottom: 4px solid #4caf50;
        .card-icon { background: #e8f5e9; color: #4caf50; }
      }
      &.pending {
        border-bottom: 4px solid #ff9800;
        .card-icon { background: #fff3e0; color: #ff9800; }
      }
      &.cancelled {
        border-bottom: 4px solid #f44336;
        .card-icon { background: #ffebee; color: #f44336; }
      }
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
      gap: 24px;
    }
    .chart-card {
      border-radius: 10px;
      padding-bottom: 16px;
      mat-card-header {
        margin-bottom: 16px;
      }
    }
    .chart-wrapper {
      position: relative;
      min-height: 280px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .no-data {
      color: #999;
      font-style: italic;
    }
  `]
})
export class ReportsComponent implements OnInit {
  summary?: TodaySummary;

  // Bar Chart
  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  };
  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Total Appointments',
        backgroundColor: '#3f51b5'
      }
    ]
  };

  // Pie Chart
  pieChartOptions: ChartConfiguration['options'] = {
    responsive: true
  };
  pieChartData: ChartData<'pie'> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: ['#2196f3', '#e91e63', '#9c27b0']
      }
    ]
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    // 1. Summary Cards
    this.apiService.getTodaySummary().subscribe(s => this.summary = s);

    // 2. Doctor-wise
    this.apiService.getDoctorWiseReports().subscribe(records => {
      this.barChartData = {
        labels: records.map(r => r.doctorName),
        datasets: [
          {
            data: records.map(r => r.count),
            label: 'Total Appointments',
            backgroundColor: '#3f51b5'
          }
        ]
      };
    });

    // 3. Gender Distribution
    this.apiService.getGenderDistribution().subscribe(records => {
      this.pieChartData = {
        labels: records.map(r => r.gender),
        datasets: [
          {
            data: records.map(r => r.count),
            backgroundColor: ['#2196f3', '#e91e63', '#ffc107', '#4caf50']
          }
        ]
      };
    });
  }
}
