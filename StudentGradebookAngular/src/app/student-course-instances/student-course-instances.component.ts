import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, Subject, forkJoin, of, switchMap, catchError, tap } from 'rxjs';


import { GradebookService } from '../services/gradebook.service';
import {
  Course,
  CourseInstance,
  Semester,
  Student,
  StudentCourseInstance,
} from '../models/gradebook.models';

// One table row: an enrollment joined with the names/labels needed to display it.
export interface EnrollmentRow {
  enrollment: StudentCourseInstance;
  studentName: string;
  courseLabel: string;
  term: string;
  year: number | null;
}

// The two ways to look at enrollments. Each maps to one GET endpoint on the API.
type ViewMode = 'student' | 'course';

@Component({
  selector: 'app-student-course-instances',
  standalone: false,
  templateUrl: './student-course-instances.component.html',
  styleUrl: './student-course-instances.component.css',
})
export class StudentCourseInstancesComponent implements OnInit {
  private gradebook = inject(GradebookService);
  private snackBar = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);

  // Lookup data used to turn IDs into readable names.
  students: Student[] = [];
  courseInstances: CourseInstance[] = [];
  private studentsById = new Map<string, Student>();
  private coursesById = new Map<string, Course>();
  private courseInstancesById = new Map<string, CourseInstance>();

  loadingLookups = true;
  lookupError: string | null = null;

  // Current selection + results for each tab.
  selectedStudentId: string | null = null;
  selectedCourseInstanceId: string | null = null;
  studentRows: EnrollmentRow[] = [];
  courseRows: EnrollmentRow[] = [];
  loading: Record<ViewMode, boolean> = { student: false, course: false };
  errors: Record<ViewMode, string | null> = { student: null, course: null };

  // Inline grade editing: only one row can be edited at a time.
  editingId: string | null = null;
  editGrade: number | null = null;
  saving = false;

  readonly studentColumns = ['course', 'term', 'grade', 'actions'];
  readonly courseColumns = ['student', 'grade', 'actions'];

  // One stream per tab. switchMap cancels a tab's in-flight request if the user
  // picks a different student/section first, without touching the other tab.
  private selections: Record<ViewMode, Subject<string>> = {
    student: new Subject<string>(),
    course: new Subject<string>(),
  };

  ngOnInit(): void {
    this.listenForSelections('student');
    this.listenForSelections('course');
    this.loadLookups();
  }

  loadLookups(): void {
    this.loadingLookups = true;
    this.lookupError = null;

    forkJoin({
      students: this.gradebook.getStudents(),
      // Courses can't be created through the API yet, so tolerate this one failing or being empty.
      courses: this.gradebook.getCourses().pipe(catchError(() => of([] as Course[]))),
      courseInstances: this.gradebook.getCourseInstances(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ students, courses, courseInstances }) => {
          this.studentsById = new Map(students.map(s => [s.studentId, s]));
          this.coursesById = new Map(courses.map(c => [c.courseID, c]));
          this.courseInstancesById = new Map(courseInstances.map(ci => [ci.courseInstanceID, ci]));

          this.students = [...students].sort((a, b) => this.studentName(a).localeCompare(this.studentName(b)));
          this.courseInstances = [...courseInstances].sort((a, b) =>
            this.sectionLabel(a).localeCompare(this.sectionLabel(b)));

          this.loadingLookups = false;
          this.reloadCurrentSelection();
        },
        error: (err: HttpErrorResponse) => {
          this.lookupError = this.describeError(err, 'reach the Gradebook API');
          this.loadingLookups = false;
        },
      });
  }

  onStudentSelected(studentId: string): void {
    this.selectedStudentId = studentId;
    this.selections.student.next(studentId);
  }

  onCourseInstanceSelected(courseInstanceId: string): void {
    this.selectedCourseInstanceId = courseInstanceId;
    this.selections.course.next(courseInstanceId);
  }

  // Tab 0 = By Student, tab 1 = By Course. Refetch so a grade edited in one view shows up in the other.
  onTabChange(index: number): void {
    this.cancelEdit();
    if (index === 0 && this.selectedStudentId) {
      this.onStudentSelected(this.selectedStudentId);
    } else if (index === 1 && this.selectedCourseInstanceId) {
      this.onCourseInstanceSelected(this.selectedCourseInstanceId);
    }
  }

  // ---------- Grade editing ----------

  startEdit(row: EnrollmentRow): void {
    this.editingId = row.enrollment.studentCourseInstanceID;
    this.editGrade = row.enrollment.grade;
    // Focus the grade box once Angular has rendered it.
    setTimeout(() => document.querySelector<HTMLInputElement>('.grade-input input')?.select());
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editGrade = null;
    this.saving = false;
  }

  isEditing(row: EnrollmentRow): boolean {
    return this.editingId === row.enrollment.studentCourseInstanceID;
  }

  get editGradeValid(): boolean {
    return this.editGrade !== null && this.editGrade >= 0 && this.editGrade <= 100;
  }

  saveEdit(row: EnrollmentRow): void {
    if (!this.editGradeValid || this.saving) {
      return;
    }

    const grade = Math.round(this.editGrade! * 10) / 10;
    this.saving = true;

    this.gradebook
      .setGrade({
        studentID: row.enrollment.studentID,
        courseInstanceID: row.enrollment.courseInstanceID,
        grade,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          row.enrollment.grade = grade;
          this.cancelEdit();
          this.snackBar.open(`Saved ${grade.toFixed(1)} for ${row.studentName} in ${row.courseLabel}`, 'OK', {
            duration: 3000,
          });
        },
        error: (err: HttpErrorResponse) => {
          this.saving = false;
          this.snackBar.open(this.describeError(err, 'save the grade'), 'Dismiss', { duration: 6000 });
        },
      });
  }

  // ---------- Display helpers ----------

  // Typed accessors for the shared results template (its context variables are untyped).
  isLoading(mode: ViewMode): boolean {
    return this.loading[mode];
  }

  errorFor(mode: ViewMode): string | null {
    return this.errors[mode];
  }

  studentName(student: Student | undefined): string {
    return student ? `${student.lastName}, ${student.firstName}` : 'Unknown student';
  }

  courseLabel(courseId: string): string {
    const course = this.coursesById.get(courseId);
    // The API has no way to create Courses yet, so fall back to a short ID.
    return course?.title || `Course ${courseId.slice(0, 8)}`;
  }

  termLabel(term: Semester | string): string {
    return typeof term === 'number' ? Semester[term] ?? 'Unknown' : term;
  }

  sectionLabel(ci: CourseInstance): string {
    return `${this.courseLabel(ci.courseID)} · ${this.termLabel(ci.courseTerm)} ${ci.courseYear}`;
  }

  letterGrade(grade: number): string {
    if (grade >= 90) return 'A';
    if (grade >= 80) return 'B';
    if (grade >= 70) return 'C';
    if (grade >= 60) return 'D';
    return 'F';
  }

  average(rows: EnrollmentRow[]): number | null {
    if (rows.length === 0) {
      return null;
    }
    return rows.reduce((sum, r) => sum + r.enrollment.grade, 0) / rows.length;
  }

  get selectedStudent(): Student | undefined {
    return this.selectedStudentId ? this.studentsById.get(this.selectedStudentId) : undefined;
  }

  get selectedCourseInstance(): CourseInstance | undefined {
    return this.selectedCourseInstanceId ? this.courseInstancesById.get(this.selectedCourseInstanceId) : undefined;
  }

  // ---------- Internals ----------

  private listenForSelections(mode: ViewMode): void {
    this.selections[mode]
      .pipe(
        tap(() => {
          this.loading[mode] = true;
          this.errors[mode] = null;
          this.cancelEdit();
        }),
        switchMap(id => this.fetchEnrollments(mode, id).pipe(
          catchError((err: HttpErrorResponse) => {
            this.errors[mode] = this.describeError(err, 'load enrollments');
            return of([] as StudentCourseInstance[]);
          }),
        )),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(enrollments => {
        const rows = enrollments.map(e => this.toRow(e));
        if (mode === 'student') {
          this.studentRows = rows.sort((a, b) => a.courseLabel.localeCompare(b.courseLabel));
        } else {
          this.courseRows = rows.sort((a, b) => a.studentName.localeCompare(b.studentName));
        }
        this.loading[mode] = false;
      });
  }

  private fetchEnrollments(mode: ViewMode, id: string): Observable<StudentCourseInstance[]> {
    return mode === 'student'
      ? this.gradebook.getEnrollmentsForStudent(id)
      : this.gradebook.getEnrollmentsForCourseInstance(id);
  }

  private reloadCurrentSelection(): void {
    // After a refresh, drop selections that no longer exist and reload the ones that do.
    if (this.selectedStudentId && !this.studentsById.has(this.selectedStudentId)) {
      this.selectedStudentId = null;
      this.studentRows = [];
    }
    if (this.selectedCourseInstanceId && !this.courseInstancesById.has(this.selectedCourseInstanceId)) {
      this.selectedCourseInstanceId = null;
      this.courseRows = [];
    }
    if (this.selectedStudentId) {
      this.onStudentSelected(this.selectedStudentId);
    }
    if (this.selectedCourseInstanceId) {
      this.onCourseInstanceSelected(this.selectedCourseInstanceId);
    }
  }

  private toRow(e: StudentCourseInstance): EnrollmentRow {
    const ci = this.courseInstancesById.get(e.courseInstanceID);
    return {
      enrollment: e,
      studentName: this.studentName(this.studentsById.get(e.studentID)),
      courseLabel: ci ? this.courseLabel(ci.courseID) : `Section ${e.courseInstanceID.slice(0, 8)}`,
      term: ci ? this.termLabel(ci.courseTerm) : 'Unknown',
      year: ci ? ci.courseYear : null,
    };
  }

  private describeError(err: HttpErrorResponse, action: string): string {
    if (err.status === 0 || err.status === 502 || err.status === 504) {
      return `Couldn't ${action}. Is the StudentGradebookAPI project running?`;
    }
    // ASP.NET returns either a plain string or a ProblemDetails object.
    if (typeof err.error === 'string' && err.error.trim()) {
      return `Couldn't ${action}: ${err.error}`;
    }
    const validation = err.error?.errors as Record<string, string[]> | undefined;
    if (validation) {
      return `Couldn't ${action}: ${Object.values(validation).flat().join(' ')}`;
    }
    return `Couldn't ${action} (HTTP ${err.status}).`;
  }
}
