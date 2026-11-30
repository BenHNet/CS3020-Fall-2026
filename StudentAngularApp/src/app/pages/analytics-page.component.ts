import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MetricCard } from '../components/metric-card.component';
import { countByStatus } from '../grade-status';
import { GradebookStore } from '../gradebook-store.service';

@Component({
  selector: 'app-analytics-page',
  templateUrl: './analytics-page.component.html',
  imports: [ButtonModule, CardModule, MetricCard, ProgressBarModule, RouterLink, TableModule, TagModule],
})
export class AnalyticsPage {
  readonly store = inject(GradebookStore);

  readonly offeringStats = computed(() => {
    const gradesByOffering = new Map<string, (number | null)[]>();
    for (const { enrollment } of this.store.gradeRows()) {
      const grades = gradesByOffering.get(enrollment.courseInstanceID) ?? [];
      grades.push(enrollment.grade);
      gradesByOffering.set(enrollment.courseInstanceID, grades);
    }

    return this.store.courseInstances().map((offering) => {
      const grades = gradesByOffering.get(offering.courseInstanceID) ?? [];
      const counts = countByStatus(grades);
      const graded = grades.filter((grade): grade is number => grade !== null);
      const average = graded.length
        ? Math.round(graded.reduce((sum, grade) => sum + grade, 0) / graded.length)
        : null;
      const passRate = graded.length ? Math.round((counts.passing / graded.length) * 100) : null;
      const course = this.store.courses().find((item) => item.courseID === offering.courseID);

      return {
        courseID: offering.courseID,
        courseTitle: course?.title ?? 'Course unavailable',
        courseInstanceID: offering.courseInstanceID,
        termLabel: `${offering.courseTerm} ${offering.courseYear}`,
        termSortKey: offering.courseYear * 10 + ['Spring', 'Summer', 'Fall'].indexOf(offering.courseTerm),
        enrolled: grades.length,
        ...counts,
        average,
        averageSortKey: average ?? -1,
        passRate,
        passRateSortKey: passRate ?? -1,
      };
    });
  });

  readonly totalEnrollments = computed(() => this.store.gradeRows().length);
  readonly gradedCount = computed(() =>
    this.store.gradeRows().filter(({ enrollment }) => enrollment.grade !== null).length
  );
  readonly overallAverage = computed(() => {
    const grades = this.store.gradeRows()
      .map(({ enrollment }) => enrollment.grade)
      .filter((grade): grade is number => grade !== null);
    return grades.length ? Math.round(grades.reduce((sum, grade) => sum + grade, 0) / grades.length) : null;
  });
}
