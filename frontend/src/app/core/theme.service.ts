import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly storageKey = 'opd_theme_mode';
  isDarkMode = signal<boolean>(this.loadInitialTheme());

  constructor() {
    effect(() => {
      const dark = this.isDarkMode();
      localStorage.setItem(this.storageKey, dark ? 'dark' : 'light');
      if (dark) {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
    });
  }

  toggleTheme(): void {
    this.isDarkMode.update(prev => !prev);
  }

  private loadInitialTheme(): boolean {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      return saved === 'dark';
    }
    // Check OS preference
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
