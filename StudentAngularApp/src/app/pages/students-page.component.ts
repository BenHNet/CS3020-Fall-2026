import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { finalize } from 'rxjs';
import { GradeStatusTag } from '../components/grade-status-tag.component';
import { Student } from '../gradebook-api.service';
import { GradebookRow, GradebookStore } from '../gradebook-store.service';

@Component({
  selector: 'app-students-page',
  templateUrl: './students-page.component.html',
  imports: [
    ButtonModule,
    CardModule,
    DialogModule,
    GradeStatusTag,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    ReactiveFormsModule,
    RouterLink,
    SelectModule,
    TableModule,
    TagModule,
  ],
})
export class StudentsPage {
  readonly store = inject(GradebookStore);
  private readonly document = inject(DOCUMENT);
  private dialogOpener: HTMLElement | null = null;

  readonly loading = this.store.loading;
  readonly loadError = this.store.loadError;
  readonly students = this.store.students;
  readonly searchTerm = signal('');
  readonly studentDialogVisible = signal(false);
  readonly profileDialogVisible = signal(false);
  readonly selectedStudent = signal<Student | null>(null);
  readonly studentSaving = signal(false);
  readonly studentSaveError = signal('');
  readonly enrollmentSaving = signal(false);
  readonly enrollmentError = signal('');

  readonly studentForm = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
  });

  readonly availableOfferings = computed(() => {
    const student = this.selectedStudent();
    const enrolledIds = new Set((student && this.store.enrollmentsByStudent()[student.studentId] || []).map((enrollment) => enrollment.courseInstanceID));
    return this.store.courseInstances()
      .filter((instance) => !enrolledIds.has(instance.courseInstanceID))
      .map((instance) => ({
        courseInstanceID: instance.courseInstanceID,
        label: this.store.offeringLabel(instance.courseInstanceID),
      }));
  });

  readonly enrollmentForm = new FormGroup({
    courseInstanceID: new FormControl<string | null>(null, Validators.required),
  });

  readonly filteredStudents = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.students().filter((student) =>
      `${student.firstName} ${student.lastName}`.toLocaleLowerCase().includes(query)
    );
  });

  readonly studentEnrollmentRows = computed((): GradebookRow[] => {
    const student = this.selectedStudent();
    if (!student) {
      return [];
    }

    return (this.store.enrollmentsByStudent()[student.studentId] ?? []).map((enrollment) => ({
      student,
      enrollment,
    }));
  });

  updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  openAddStudent(): void {
    this.rememberDialogOpener();
    this.store.clearSuccessMessage();
    this.studentForm.reset();
    this.studentSaveError.set('');
    this.studentDialogVisible.set(true);
  }

  createStudent(): void {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    this.studentSaving.set(true);
    this.studentSaveError.set('');
    this.store
      .addStudent(this.studentForm.getRawValue())
      .pipe(finalize(() => this.studentSaving.set(false)))
      .subscribe({
        next: () => this.studentDialogVisible.set(false),
        error: (error: unknown) => {
          this.studentSaveError.set(
            this.store.getErrorMessage(error, 'Could not add this student. Please try again.')
          );
        },
      });
  }

  openStudent(student: Student): void {
    this.rememberDialogOpener();
    this.selectedStudent.set(student);
    this.enrollmentForm.reset();
    this.enrollmentError.set('');
    this.profileDialogVisible.set(true);
  }

  restoreDialogFocus(): void {
    this.dialogOpener?.focus();
    this.dialogOpener = null;
  }

  private rememberDialogOpener(): void {
    this.dialogOpener = this.document.activeElement instanceof HTMLElement
      ? this.document.activeElement
      : null;
  }

  enrollStudent(): void {
    const student = this.selectedStudent();
    const courseInstanceID = this.enrollmentForm.controls.courseInstanceID.value;
    if (!student || !courseInstanceID || this.enrollmentForm.invalid) {
      this.enrollmentForm.markAllAsTouched();
      return;
    }

    this.enrollmentSaving.set(true);
    this.enrollmentError.set('');
    this.store.enrollStudent({ studentID: student.studentId, courseInstanceID }, student)
      .pipe(finalize(() => this.enrollmentSaving.set(false)))
      .subscribe({
        next: () => this.enrollmentForm.reset(),
        error: (error: unknown) => this.enrollmentError.set(
          this.store.getErrorMessage(error, 'Could not enroll this student. Please try again.')
        ),
      });
  }

  closeProfile(): void {
    this.profileDialogVisible.set(false);
    this.selectedStudent.set(null);
  }

  studentName(student: Student): string {
    return `${student.firstName} ${student.lastName}`;
  }

  enrollmentCountFor(student: Student): number {
    return this.store.enrollmentCountFor(student);
  }

}
