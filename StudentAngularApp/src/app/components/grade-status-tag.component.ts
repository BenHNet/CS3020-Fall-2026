import { Component, computed, input } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { GRADE_STATUS_LABELS, GRADE_STATUS_SEVERITIES, gradeStatus } from '../grade-status';

@Component({
  selector: 'app-grade-status-tag',
  imports: [TagModule],
  template: `<p-tag [value]="label()" [severity]="severity()" />`,
})
export class GradeStatusTag {
  readonly grade = input.required<number | null>();

  private readonly status = computed(() => gradeStatus(this.grade()));
  protected readonly label = computed(() => GRADE_STATUS_LABELS[this.status()]);
  protected readonly severity = computed(() => GRADE_STATUS_SEVERITIES[this.status()]);
}
