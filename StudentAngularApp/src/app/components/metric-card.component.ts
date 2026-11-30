import { Component, input } from '@angular/core';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

export type MetricTagSeverity = 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast';

@Component({
  selector: 'app-metric-card',
  imports: [CardModule, TagModule],
  template: `
    <p-card styleClass="metric-card">
      <div class="metric-topline">
        <span class="metric-label">{{ label() }}</span>
        <span class="metric-icon" aria-hidden="true"><i [class]="icon()"></i></span>
      </div>
      <p class="metric-value">{{ value() }}</p>
      <div class="metric-footer">
        <span class="metric-caption">{{ caption() }}</span>
        @if (tag(); as tagValue) {
          <p-tag [value]="tagValue" [severity]="tagSeverity()" />
        }
      </div>
    </p-card>
  `,
})
export class MetricCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly icon = input.required<string>();
  readonly caption = input('');
  readonly tag = input('');
  readonly tagSeverity = input<MetricTagSeverity>('secondary');
}
