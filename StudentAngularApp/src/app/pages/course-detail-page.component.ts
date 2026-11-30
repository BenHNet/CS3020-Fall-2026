import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { GradeStatusTag } from '../components/grade-status-tag.component';
import { MetricCard } from '../components/metric-card.component';
import { countByStatus } from '../grade-status';
import { GradebookStore } from '../gradebook-store.service';

@Component({
  selector: 'app-course-detail-page',
  templateUrl: './course-detail-page.component.html',
  imports: [ButtonModule, CardModule, GradeStatusTag, MessageModule, MetricCard, RouterLink, TableModule],
})
export class CourseDetailPage {
  readonly store = inject(GradebookStore);
  private readonly route = inject(ActivatedRoute);
  private readonly routeParams = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });

  readonly courseID = computed(() => this.routeParams().get('courseID'));
  readonly course = computed(() => this.store.courses().find((item) => item.courseID === this.courseID()));
  readonly rows = computed(() => {
    const offeringIDs = new Set(
      this.store.courseInstances()
        .filter((instance) => instance.courseID === this.courseID())
        .map((instance) => instance.courseInstanceID)
    );
    return this.store.gradeRows().filter(({ enrollment }) => offeringIDs.has(enrollment.courseInstanceID));
  });
  readonly counts = computed(() => countByStatus(this.rows().map(({ enrollment }) => enrollment.grade)));
  readonly gradedCount = computed(() => this.rows().filter(({ enrollment }) => enrollment.grade !== null).length);
  readonly average = computed(() => {
    const grades = this.rows()
      .map(({ enrollment }) => enrollment.grade)
      .filter((grade): grade is number => grade !== null);
    return grades.length ? Math.round(grades.reduce((sum, grade) => sum + grade, 0) / grades.length) : null;
  });
  readonly passRate = computed(() => this.gradedCount() ? Math.round((this.counts().passing / this.gradedCount()) * 100) : null);
  readonly studentCount = computed(() => new Set(this.rows().map(({ student }) => student.studentId)).size);
}
