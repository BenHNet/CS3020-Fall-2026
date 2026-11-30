import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PopoverModule } from 'primeng/popover';
import { SelectButtonModule } from 'primeng/selectbutton';
import { PRIMARY_OPTIONS, PrimaryName, SURFACE_OPTIONS } from '../gradebook-theme';
import { ThemeService } from '../theme.service';

type Mode = 'light' | 'dark';

@Component({
  selector: 'app-theme-configurator',
  imports: [ButtonModule, FormsModule, PopoverModule, SelectButtonModule],
  template: `
    <button pButton type="button" severity="secondary" [text]="true" aria-label="Theme settings" aria-haspopup="dialog" [attr.aria-expanded]="open()" (click)="popover.toggle($event)"><i class="pi pi-palette" pButtonIcon></i></button>
    <p-popover #popover ariaLabel="Theme settings" (onShow)="open.set(true)" (onHide)="open.set(false)" styleClass="theme-popover">
      <div class="theme-configurator">
        <section class="theme-section" aria-labelledby="theme-primary-label">
          <h2 class="theme-section-title" id="theme-primary-label">Primary</h2>
          <div class="theme-swatches" role="group" aria-labelledby="theme-primary-label">
            @for (option of primaryOptions; track option.name) {
              <button type="button" class="theme-swatch" [class.theme-swatch--selected]="theme.palette().primary === option.name" [style.background]="primarySwatch(option.name)" [attr.aria-pressed]="theme.palette().primary === option.name" [attr.aria-label]="option.label" [title]="option.label" (click)="theme.setPrimary(option.name)"></button>
            }
          </div>
        </section>
        <section class="theme-section" aria-labelledby="theme-surface-label">
          <h2 class="theme-section-title" id="theme-surface-label">Surface</h2>
          <div class="theme-swatches" role="group" aria-labelledby="theme-surface-label">
            @for (option of surfaceOptions; track option.name) {
              <button type="button" class="theme-swatch" [class.theme-swatch--selected]="theme.palette().surface === option.name" [style.background]="'var(--p-' + option.name + '-500)'" [attr.aria-pressed]="theme.palette().surface === option.name" [attr.aria-label]="option.label" [title]="option.label" (click)="theme.setSurface(option.name)"></button>
            }
          </div>
        </section>
        <section class="theme-section" aria-labelledby="theme-mode-label">
          <h2 class="theme-section-title" id="theme-mode-label">Mode</h2>
          <p-selectbutton [options]="modeOptions" optionLabel="label" optionValue="value" [ngModel]="mode()" (ngModelChange)="setMode($event)" [allowEmpty]="false" ariaLabelledBy="theme-mode-label" [fluid]="true" size="small" />
        </section>
      </div>
    </p-popover>
  `,
})
export class ThemeConfigurator {
  readonly theme = inject(ThemeService);
  readonly open = signal(false);
  readonly primaryOptions = PRIMARY_OPTIONS;
  readonly surfaceOptions = SURFACE_OPTIONS;
  readonly modeOptions: { label: string; value: Mode }[] = [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ];
  readonly mode = computed<Mode>(() => (this.theme.isDark() ? 'dark' : 'light'));

  primarySwatch(name: PrimaryName): string {
    if (name === 'noir') {
      const shade = this.theme.isDark() ? 50 : 950;
      return `var(--p-${this.theme.palette().surface}-${shade})`;
    }

    return `var(--p-${name}-500)`;
  }

  setMode(mode: Mode): void {
    this.theme.setDark(mode === 'dark');
  }
}
