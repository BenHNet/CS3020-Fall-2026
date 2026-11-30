import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MeterGroupModule, MeterItem } from 'primeng/metergroup';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { GradeStatusTag } from '../components/grade-status-tag.component';
import { MetricCard } from '../components/metric-card.component';
import { CourseTerm } from '../gradebook-api.service';
import { countByStatus, GRADE_STATUS_LABELS, GradeStatus, gradeStatus, PASSING_GRADE } from '../grade-status';
import { GradebookStore } from '../gradebook-store.service';

const ATTENTION_ROW_LIMIT = 5;

const STATUS_METER_COLORS: Readonly<Record<GradeStatus, string>> = {
  passing: 'var(--p-green-500)',
  failing: 'var(--p-red-500)',
  ungraded: 'var(--p-orange-400)',
};

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.component.html',
  imports: [ButtonModule, CardModule, GradeStatusTag, MeterGroupModule, MetricCard, RouterLink, TableModule, TagModule],
})
export class DashboardPage {
  readonly store = inject(GradebookStore);
  readonly passingGrade = PASSING_GRADE;
  readonly availableCourseTerms: readonly ('All' | CourseTerm)[] = ['All', 'Spring', 'Summer', 'Fall'];
  readonly selectedCourseTerm = signal<'All' | CourseTerm>('All');

  readonly filteredOfferings = computed(() => {
    const selectedTerm = this.selectedCourseTerm();
    return this.store.courseInstances()
      .filter((offering) => selectedTerm === 'All' || offering.courseTerm === selectedTerm)
      .map((offering) => ({
        ...offering,
        courseTitle: this.store.courses().find((course) => course.courseID === offering.courseID)?.title ?? 'Course details unavailable',
      }))
      .sort((left, right) => right.courseYear - left.courseYear || left.courseTerm.localeCompare(right.courseTerm));
  });

  readonly statusCounts = computed(() =>
    countByStatus(this.store.gradeRows().map(({ enrollment }) => enrollment.grade))
  );

  readonly averageGrade = computed(() => {
    const grades = this.store
      .gradeRows()
      .map(({ enrollment }) => enrollment.grade)
      .filter((grade): grade is number => grade !== null);
    return grades.length === 0 ? null : grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
  });

  readonly distribution = computed((): MeterItem[] => {
    const counts = this.statusCounts();
    const total = this.store.gradeRows().length;
    return (Object.keys(counts) as GradeStatus[]).map((status) => ({
      label: GRADE_STATUS_LABELS[status],
      value: total === 0 ? 0 : (counts[status] / total) * 100,
      color: STATUS_METER_COLORS[status],
    }));
  });

  readonly distributionRows = computed(() => {
    const counts = this.statusCounts();
    return (Object.keys(counts) as GradeStatus[]).map((status) => ({
      status,
      label: GRADE_STATUS_LABELS[status],
      count: counts[status],
      color: STATUS_METER_COLORS[status],
    }));
  });

  readonly attentionRows = computed(() =>
    this.store
      .gradeRows()
      .filter(({ enrollment }) => gradeStatus(enrollment.grade) !== 'passing')
  );

  readonly attentionPreview = computed(() => this.attentionRows().slice(0, ATTENTION_ROW_LIMIT));

  readonly ungradedTag = computed(() => {
    const ungraded = this.statusCounts().ungraded;
    return this.store.loading() || ungraded === 0 ? '' : `${ungraded} ungraded`;
  });

  readonly gradedTag = computed(() => {
    const { passing, failing } = this.statusCounts();
    return this.store.loading() ? '' : `${passing + failing} graded`;
  });

  readonly coursesTag = computed(() => {
    const courseCount = this.store.courses().length;
    return this.store.loading() ? '' : `${courseCount} ${courseCount === 1 ? 'course' : 'courses'}`;
  });

  metricValue(value: number | null, digits = 0): string {
    if (this.store.loading() || value === null) {
      return '—';
    }

    return value.toFixed(digits);
  }
}
