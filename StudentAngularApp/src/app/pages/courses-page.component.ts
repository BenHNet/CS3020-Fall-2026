import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { GradebookStore } from '../gradebook-store.service';
import { CourseTerm } from '../gradebook-api.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-courses-page',
  templateUrl: './courses-page.component.html',
  imports: [
    ButtonModule,
    CardModule,
    DialogModule,
    InputNumberModule,
    InputTextModule,
    MessageModule,
    ReactiveFormsModule,
    RouterLink,
    SelectButtonModule,
    SelectModule,
    TableModule,
    TagModule,
    TextareaModule,
  ],
})
export class CoursesPage {
  readonly store = inject(GradebookStore);
  private readonly document = inject(DOCUMENT);
  private dialogOpener: HTMLElement | null = null;
  readonly courseDialogVisible = signal(false);
  readonly offeringDialogVisible = signal(false);
  readonly saving = signal(false);
  readonly saveError = signal('');
  readonly terms: CourseTerm[] = ['Spring', 'Summer', 'Fall'];
  readonly availableCourses = computed(() => this.store.courses());
  readonly offerings = computed(() =>
    this.store.courseInstances().map((instance) => ({
      ...instance,
      courseTitle: this.store.courses().find((course) => course.courseID === instance.courseID)?.title ?? 'Course unavailable',
      termSortKey: instance.courseYear * 10 + this.terms.indexOf(instance.courseTerm),
    }))
  );
  readonly courseRows = computed(() =>
    this.store.courses().map((course) => ({
      ...course,
      offeringCount: this.offeringCountFor(course.courseID),
    }))
  );

  readonly courseForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(500)] }),
  });

  readonly offeringForm = new FormGroup({
    courseID: new FormControl<string | null>(null, Validators.required),
    courseTerm: new FormControl<CourseTerm>('Fall', { nonNullable: true, validators: Validators.required }),
    courseYear: new FormControl(new Date().getFullYear(), { nonNullable: true, validators: [Validators.required, Validators.min(1900), Validators.max(2200)] }),
  });

  openCourseDialog(): void {
    this.rememberDialogOpener();
    this.store.clearSuccessMessage();
    this.courseForm.reset();
    this.saveError.set('');
    this.courseDialogVisible.set(true);
  }

  openOfferingDialog(): void {
    this.rememberDialogOpener();
    this.store.clearSuccessMessage();
    this.offeringForm.reset({ courseID: null, courseTerm: 'Fall', courseYear: new Date().getFullYear() });
    this.saveError.set('');
    this.offeringDialogVisible.set(true);
  }

  createCourse(): void {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.store.addCourse(this.courseForm.getRawValue()).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => this.courseDialogVisible.set(false),
      error: (error: unknown) => this.saveError.set(this.store.getErrorMessage(error, 'Could not add this course. Please try again.')),
    });
  }

  createOffering(): void {
    const courseID = this.offeringForm.controls.courseID.value;
    if (this.offeringForm.invalid || !courseID) {
      this.offeringForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.store.addCourseInstance({
      courseID,
      courseTerm: this.offeringForm.controls.courseTerm.value,
      courseYear: this.offeringForm.controls.courseYear.value,
    })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => this.offeringDialogVisible.set(false),
        error: (error: unknown) => this.saveError.set(this.store.getErrorMessage(error, 'Could not create this course offering. Please try again.')),
      });
  }

  offeringCountFor(courseID: string): number {
    return this.store.courseInstances().filter((instance) => instance.courseID === courseID).length;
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
}
