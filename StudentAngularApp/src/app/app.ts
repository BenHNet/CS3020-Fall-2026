import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { MessageModule } from 'primeng/message';
import { ThemeConfigurator } from './components/theme-configurator.component';
import { GradebookStore } from './gradebook-store.service';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [ButtonModule, DrawerModule, MessageModule, NgTemplateOutlet, RouterLink, RouterLinkActive, RouterOutlet, ThemeConfigurator],
})
export class App implements OnInit, OnDestroy {
  readonly store = inject(GradebookStore);
  readonly theme = inject(ThemeService);
  readonly isMobile = signal(false);
  readonly desktopNavExpanded = signal(true);
  readonly mobileNavOpen = signal(false);
  private mediaQuery?: MediaQueryList;
  private mediaQueryListener?: (event: MediaQueryListEvent) => void;

  constructor() {
    this.store.loadData();
  }

  ngOnInit(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    this.mediaQuery = window.matchMedia('(max-width: 1023px)');
    this.isMobile.set(this.mediaQuery.matches);
    this.mediaQueryListener = (event) => {
      this.isMobile.set(event.matches);
      this.mobileNavOpen.set(false);
    };
    this.mediaQuery.addEventListener('change', this.mediaQueryListener);
  }

  ngOnDestroy(): void {
    if (this.mediaQuery && this.mediaQueryListener) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryListener);
    }
  }

  closeNavigationOnMobile(): void {
    if (this.isMobile()) {
      this.mobileNavOpen.set(false);
    }
  }

  toggleNavigation(): void {
    if (this.isMobile()) {
      this.mobileNavOpen.update((open) => !open);
      return;
    }

    this.desktopNavExpanded.update((expanded) => !expanded);
  }

  navigationToggleLabel(): string {
    if (this.isMobile()) {
      return this.mobileNavOpen() ? 'Close navigation' : 'Open navigation';
    }

    return this.desktopNavExpanded() ? 'Collapse navigation' : 'Expand navigation';
  }

  refresh(): void {
    this.store.loadData();
  }
}
