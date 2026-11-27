import { Component, HostListener, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { Patient } from './models';

interface NavigationItem {
  title: string;
  route: string;
  icon: string;
  category: 'Navigation' | 'Action';
  roles: string[];
}

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="palette-overlay" *ngIf="isOpen()" (click)="close()">
      <div class="palette-modal" (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div class="palette-input-wrap">
          <mat-icon class="search-icon">search</mat-icon>
          <input
            #commandInput
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="onQueryChange()"
            (keydown)="onKeyDown($event)"
            placeholder="Type a command, page or search patient name/phone..."
            class="palette-input"
            autocomplete="off"
            spellcheck="false"
          />
          <span class="esc-badge">ESC</span>
        </div>

        <div class="palette-results">
          <!-- Navigation Matches -->
          <div class="result-group" *ngIf="filteredNavItems.length > 0">
            <div class="group-label">PAGES & WORKSPACES</div>
            <div
              *ngFor="let item of filteredNavItems; let idx = index"
              class="palette-item"
              [class.selected]="selectedIndex === idx"
              (click)="navigateTo(item.route)">
              <mat-icon class="item-icon">{{ item.icon }}</mat-icon>
              <div class="item-title">{{ item.title }}</div>
              <span class="item-meta">Jump to</span>
            </div>
          </div>

          <!-- Patient Search Matches -->
          <div class="result-group" *ngIf="patientResults().length > 0">
            <div class="group-label">PATIENT PROFILES</div>
            <div
              *ngFor="let p of patientResults(); let idx = index"
              class="palette-item"
              [class.selected]="selectedIndex === (filteredNavItems.length + idx)"
              (click)="selectPatient(p)">
              <div class="avatar-chip">{{ p.name.substring(0, 1).toUpperCase() }}</div>
              <div class="item-title">
                {{ p.name }}
                <span class="phone-hint">({{ p.phone }} • {{ p.gender }}, {{ p.age }} yrs)</span>
              </div>
              <span class="item-meta">View Directory</span>
            </div>
          </div>

          <!-- Empty query state helper -->
          <div class="empty-query-hint" *ngIf="filteredNavItems.length === 0 && patientResults().length === 0">
            <mat-icon>manage_search</mat-icon>
            <p>No matching commands or patients found for "{{ searchQuery }}".</p>
          </div>
        </div>

        <div class="palette-footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
          <span><kbd>Enter</kbd> to select</span>
          <span><kbd>Esc</kbd> to dismiss</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .palette-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(4px);
      z-index: 99998;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 12vh;
      animation: fadeIn 0.2s ease-out;
    }
    .palette-modal {
      width: 100%;
      max-width: 620px;
      background: var(--card-bg, #ffffff);
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: var(--radius-2xl, 20px);
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      animation: scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .palette-input-wrap {
      display: flex;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color, #e2e8f0);
      gap: 12px;
      .search-icon {
        color: var(--primary-color, #0284c7);
        font-size: 24px;
        width: 24px;
        height: 24px;
      }
      .palette-input {
        flex: 1;
        background: transparent;
        border: none;
        outline: none;
        font-size: 16px;
        color: var(--text-main, #0f172a);
        font-family: inherit;
        &::placeholder {
          color: var(--text-muted, #94a3b8);
        }
      }
      .esc-badge {
        font-size: 11px;
        font-weight: 600;
        background: var(--bg-color, #f1f5f9);
        color: var(--text-muted, #64748b);
        border: 1px solid var(--border-color, #e2e8f0);
        padding: 2px 6px;
        border-radius: 4px;
      }
    }
    .palette-results {
      max-height: 380px;
      overflow-y: auto;
      padding: 12px;
    }
    .result-group {
      margin-bottom: 12px;
      .group-label {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: var(--text-muted, #94a3b8);
        padding: 4px 10px 8px;
      }
    }
    .palette-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-md, 10px);
      cursor: pointer;
      transition: background 0.15s ease;
      color: var(--text-main, #0f172a);

      &:hover, &.selected {
        background: var(--primary-light, #e0f2fe);
        color: var(--primary-color, #0284c7);
        .item-icon { color: var(--primary-color, #0284c7); }
        .item-meta { color: var(--primary-color, #0284c7); }
      }

      .item-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        color: var(--text-muted, #64748b);
      }
      .item-title {
        flex: 1;
        font-size: 14px;
        font-weight: 500;
        .phone-hint {
          font-size: 12px;
          color: var(--text-muted, #64748b);
          margin-left: 6px;
        }
      }
      .item-meta {
        font-size: 12px;
        color: var(--text-muted, #94a3b8);
      }
    }
    .avatar-chip {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--primary-light, #e0f2fe);
      color: var(--primary-color, #0284c7);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
    }
    .empty-query-hint {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 36px 16px;
      color: var(--text-muted, #94a3b8);
      mat-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
        margin-bottom: 8px;
      }
      p {
        margin: 0;
        font-size: 14px;
      }
    }
    .palette-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 16px;
      padding: 10px 16px;
      border-top: 1px solid var(--border-color, #e2e8f0);
      background: var(--bg-color, #f8fafc);
      font-size: 12px;
      color: var(--text-muted, #64748b);

      kbd {
        background: var(--card-bg, #ffffff);
        border: 1px solid var(--border-color, #cbd5e1);
        border-radius: 4px;
        padding: 1px 5px;
        font-size: 10px;
      }
    }
    @keyframes scaleUp {
      from { transform: scale(0.96) translateY(-8px); opacity: 0; }
      to { transform: scale(1) translateY(0); opacity: 1; }
    }
  `]
})
export class CommandPaletteComponent implements OnInit {
  isOpen = signal<boolean>(false);
  searchQuery = '';
  selectedIndex = 0;
  patientResults = signal<Patient[]>([]);

  readonly navItems: NavigationItem[] = [
    { title: 'Patients Directory', route: '/patients', icon: 'people_outline', category: 'Navigation', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
    { title: 'Appointments Schedule', route: '/appointments', icon: 'event_available', category: 'Navigation', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
    { title: 'Live Queue Board', route: '/queue', icon: 'live_tv', category: 'Navigation', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
    { title: 'Executive Reports & Analytics', route: '/reports', icon: 'insights', category: 'Navigation', roles: ['ADMIN'] }
  ];

  filteredNavItems: NavigationItem[] = [];

  constructor(
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.updateFilteredNav();
  }

  @HostListener('window:keydown', ['$event'])
  onGlobalKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.toggle();
    } else if (event.key === 'Escape' && this.isOpen()) {
      this.close();
    }
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    this.isOpen.set(true);
    this.searchQuery = '';
    this.selectedIndex = 0;
    this.updateFilteredNav();
  }

  close(): void {
    this.isOpen.set(false);
  }

  updateFilteredNav(): void {
    const q = this.searchQuery.toLowerCase().trim();
    this.filteredNavItems = this.navItems.filter(item => {
      const allowed = this.authService.hasRole(item.roles);
      if (!allowed) return false;
      return !q || item.title.toLowerCase().includes(q);
    });
  }

  onQueryChange(): void {
    this.selectedIndex = 0;
    this.updateFilteredNav();

    const q = this.searchQuery.trim();
    if (q.length >= 2) {
      this.apiService.searchPatients(q, 0, 5).subscribe({
        next: (res) => {
          this.patientResults.set(res.content);
        },
        error: () => this.patientResults.set([])
      });
    } else {
      this.patientResults.set([]);
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    const totalCount = this.filteredNavItems.length + this.patientResults().length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % (totalCount || 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + totalCount) % (totalCount || 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.executeSelected();
    }
  }

  executeSelected(): void {
    if (this.selectedIndex < this.filteredNavItems.length) {
      this.navigateTo(this.filteredNavItems[this.selectedIndex].route);
    } else {
      const pIndex = this.selectedIndex - this.filteredNavItems.length;
      const patient = this.patientResults()[pIndex];
      if (patient) {
        this.selectPatient(patient);
      }
    }
  }

  navigateTo(route: string): void {
    this.close();
    this.router.navigate([route]);
  }

  selectPatient(p: Patient): void {
    this.close();
    this.router.navigate(['/patients'], { queryParams: { search: p.phone } });
  }
}
