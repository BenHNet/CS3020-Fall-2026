import { afterNextRender, Component, computed, DOCUMENT, inject, Injector, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { GradeStatusTag } from '../components/grade-status-tag.component';
import { countByStatus, GRADE_STATUS_LABELS, GradeStatus, gradeStatus } from '../grade-status';
import { GradebookRow, GradebookStore } from '../gradebook-store.service';

type StatusFilter = 'all' | 'attention' | GradeStatus;

interface StatusFilterOption {
  label: string;
  value: StatusFilter;
}

interface CourseFilterOption {
  label: string;
  value: string;
}

interface GradeRecord {
  id: string;
  row: GradebookRow;
  studentName: string;
  studentSortKey: string;
  initials: string;
  courseID: string | null;
  courseLabel: string;
  grade: number | null;
  gradeSortValue: number;
  status: GradeStatus;
  statusLabel: string;
}

@Component({
  selector: 'app-gradebook-page',
  templateUrl: './gradebook-page.component.html',
  imports: [
    ButtonModule,
    CardModule,
    GradeStatusTag,
    IconFieldModule,
    InputIconModule,
    InputNumberModule,
    InputTextModule,
    MessageModule,
    ReactiveFormsModule,
    SelectModule,
    SelectButtonModule,
    TableModule,
  ],
})
export class GradebookPage {
  readonly store = inject(GradebookStore);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  readonly loading = this.store.loading;
  readonly loadError = this.store.loadError;
  readonly enrollmentWarning = this.store.enrollmentWarning;
  readonly searchTerm = signal('');
  readonly editingId = signal<string | null>(null);
  readonly gradeSaving = signal(false);
  readonly gradeSaveError = signal('');

  readonly courseFilterControl = new FormControl(
    this.route.snapshot.queryParamMap.get('course') ?? 'all',
    { nonNullable: true }
  );
  private readonly courseFilter = toSignal(this.courseFilterControl.valueChanges, {
    initialValue: this.courseFilterControl.value,
  });
  readonly statusFilterControl = new FormControl<StatusFilter>(
    this.route.snapshot.queryParamMap.get('status') === 'attention' ? 'attention' : 'all',
    { nonNullable: true }
  );
  private readonly statusFilter = toSignal(this.statusFilterControl.valueChanges, {
    initialValue: this.statusFilterControl.value,
  });

  readonly gradeForm = new FormGroup({
    grade: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100)]),
  });

  readonly records = computed((): GradeRecord[] => {
    const courseIDByOffering = new Map(
      this.store.courseInstances().map((instance) => [instance.courseInstanceID, instance.courseID])
    );

    return this.store.gradeRows().map((row) => {
      const { student, enrollment } = row;
      const status = gradeStatus(enrollment.grade);
      return {
        id: enrollment.studentCourseInstanceID,
        row,
        studentName: `${student.firstName} ${student.lastName}`,
        studentSortKey: `${student.lastName} ${student.firstName}`.toLocaleLowerCase(),
        initials: `${student.firstName.charAt(0)}${student.lastName.charAt(0)}`,
        courseID: courseIDByOffering.get(enrollment.courseInstanceID) ?? null,
        courseLabel: this.store.offeringLabel(enrollment.courseInstanceID),
        grade: enrollment.grade,
        gradeSortValue: enrollment.grade ?? -1,
        status,
        statusLabel: GRADE_STATUS_LABELS[status],
      };
    });
  });

  readonly courseFilterOptions = computed((): CourseFilterOption[] => [
    { label: 'All courses', value: 'all' },
    ...this.store.courses()
      .map((course) => ({ label: course.title, value: course.courseID }))
      .sort((left, right) => left.label.localeCompare(right.label)),
  ]);

  readonly courseRecords = computed(() => {
    const courseID = this.courseFilter();
    return this.records().filter((record) => courseID === 'all' || record.courseID === courseID);
  });

  readonly selectedCourseTitle = computed(() =>
    this.courseFilter() === 'all'
      ? null
      : this.store.courses().find((course) => course.courseID === this.courseFilter())?.title ?? null
  );

  readonly statusFilterOptions = computed((): StatusFilterOption[] => {
    const counts = countByStatus(this.courseRecords().map(({ grade }) => grade));
    return [
      { label: `All (${this.courseRecords().length})`, value: 'all' },
      { label: `Needs attention (${counts.failing + counts.ungraded})`, value: 'attention' },
      { label: `Ungraded (${counts.ungraded})`, value: 'ungraded' },
      { label: `Passing (${counts.passing})`, value: 'passing' },
      { label: `Failing (${counts.failing})`, value: 'failing' },
    ];
  });

  readonly filteredRecords = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    return this.courseRecords().filter(
      (record) =>
        (status === 'all' ||
          (status === 'attention' ? record.status !== 'passing' : record.status === status)) &&
        `${record.studentName} ${record.courseLabel}`.toLocaleLowerCase().includes(query)
    );
  });

  updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  startEdit(record: GradeRecord): void {
    this.store.clearSuccessMessage();
    this.gradeSaveError.set('');
    this.gradeForm.reset({ grade: record.grade });
    this.editingId.set(record.id);
  }

  cancelEdit(): void {
    const id = this.editingId();
    if (this.gradeSaving() || id === null) {
      return;
    }

    this.editingId.set(null);
    this.gradeSaveError.set('');
    this.focusEditButton(id);
  }

  saveGrade(record: GradeRecord): void {
    const grade = this.gradeForm.controls.grade.value;
    if (this.gradeSaving()) {
      return;
    }

    if (this.gradeForm.invalid || grade === null) {
      this.gradeForm.markAllAsTouched();
      return;
    }

    this.gradeSaving.set(true);
    this.gradeSaveError.set('');
    this.store
      .updateGrade(
        { studentID: record.row.student.studentId, courseInstanceID: record.row.enrollment.courseInstanceID, grade },
        record.row
      )
      .pipe(finalize(() => this.gradeSaving.set(false)))
      .subscribe({
        next: () => {
          this.editingId.set(null);
          this.focusEditButton(record.id);
        },
        error: (error: unknown) => {
          this.gradeSaveError.set(this.store.getErrorMessage(error, 'Could not save this grade. Please try again.'));
        },
      });
  }

  private focusEditButton(id: string): void {
    afterNextRender(() => this.document.getElementById(`edit-grade-${id}`)?.focus(), { injector: this.injector });
  }
}
