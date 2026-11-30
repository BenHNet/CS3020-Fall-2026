import { DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { updatePreset } from '@primeuix/themes';
import {
  PaletteChoice,
  paletteSemantic,
  PrimaryName,
  readPaletteChoice,
  savePaletteChoice,
  SurfaceName,
} from './gradebook-theme';

const STORAGE_KEY = 'gradebook-theme';
const DARK_CLASS = 'app-dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly isDark = signal(this.initialPreference());
  readonly palette = signal<PaletteChoice>(readPaletteChoice());
  private readonly appliedPalette = this.palette();

  constructor() {
    effect(() => {
      const palette = this.palette();
      if (palette === this.appliedPalette) {
        return;
      }
      updatePreset({ semantic: paletteSemantic(palette) });
      savePaletteChoice(palette);
    });

    effect(() => {
      const dark = this.isDark();
      this.document.documentElement.classList.toggle(DARK_CLASS, dark);
      try {
        localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
      } catch {
        // Storage can be unavailable (private mode); the toggle still works for this session.
      }
    });
  }

  toggle(): void {
    this.isDark.update((dark) => !dark);
  }

  setDark(dark: boolean): void {
    this.isDark.set(dark);
  }

  setPrimary(primary: PrimaryName): void {
    this.palette.update((palette) => ({ ...palette, primary }));
  }

  setSurface(surface: SurfaceName): void {
    this.palette.update((palette) => ({ ...palette, surface }));
  }

  private initialPreference(): boolean {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        return stored === 'dark';
      }
    } catch {
      // Fall through to the system preference.
    }

    const view = this.document.defaultView;
    return typeof view?.matchMedia === 'function' && view.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
