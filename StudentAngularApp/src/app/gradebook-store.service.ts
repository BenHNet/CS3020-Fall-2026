import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import {
  catchError,
  finalize,
  forkJoin,
  map,
  Observable,
  of,
  retry,
  switchMap,
  tap,
  throwError,
  timer,
} from 'rxjs';
import {
  Course,
  CourseInstance,
  CreateCourseInstanceRequest,
  CreateCourseRequest,
  CreateStudentRequest,
  EnrollStudentRequest,
  GradebookApi,
  SetGradeRequest,
  Student,
  StudentCourseInstance,
} from './gradebook-api.service';

interface EnrollmentFetchResult {
  studentId: string;
  enrollments: StudentCourseInstance[];
  failed: boolean;
}

export interface GradebookRow {
  student: Student;
  enrollment: StudentCourseInstance;
}

@Injectable({ providedIn: 'root' })
export class GradebookStore {
  private readonly api = inject(GradebookApi);

  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly enrollmentWarning = signal('');
  readonly successMessage = signal('');
  readonly students = signal<Student[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly courseInstances = signal<CourseInstance[]>([]);
  readonly enrollmentsByStudent = signal<Record<string, StudentCourseInstance[]>>({});

  readonly gradeRows = computed(() => {
    const studentsById = new Map(this.students().map((student) => [student.studentId, student]));
    return Object.entries(this.enrollmentsByStudent())
      .flatMap(([studentId, enrollments]) => {
        const student = studentsById.get(studentId);
        return student ? enrollments.map((enrollment) => ({ student, enrollment })) : [];
      })
      .sort((left, right) =>
        `${left.student.lastName} ${left.student.firstName}`.localeCompare(
          `${right.student.lastName} ${right.student.firstName}`
        )
      );
  });

  loadData(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.enrollmentWarning.set('');
    this.successMessage.set('');

    forkJoin({
      students: this.api.getStudents(),
      courses: this.api.getCourses(),
      courseInstances: this.api.getCourseInstances(),
    })
      .pipe(
        retry({
          count: 5,
          delay: (error: unknown, retryCount) => {
            if (
              !(error instanceof HttpErrorResponse) ||
              (error.status !== 0 && error.status !== 408 && error.status !== 429 && error.status < 500)
            ) {
              return throwError(() => error);
            }

            return timer(Math.min(500 * 2 ** (retryCount - 1), 4000));
          },
        }),
        switchMap(({ students, courses, courseInstances }) => {
          const orderedStudents = [...students].sort((left, right) =>
            `${left.lastName} ${left.firstName}`.localeCompare(`${right.lastName} ${right.firstName}`)
          );
          this.students.set(orderedStudents);
          this.courses.set(courses);
          this.courseInstances.set(courseInstances);

          if (orderedStudents.length === 0) {
            this.enrollmentsByStudent.set({});
            return of([] as EnrollmentFetchResult[]);
          }

          return forkJoin(
            orderedStudents.map((student) =>
              this.api.getStudentEnrollments(student.studentId).pipe(
                map((enrollments) => ({ studentId: student.studentId, enrollments, failed: false })),
                catchError(() =>
                  of({ studentId: student.studentId, enrollments: [], failed: true })
                )
              )
            )
          );
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (results) => {
          const enrollmentMap = results.reduce<Record<string, StudentCourseInstance[]>>(
            (mapByStudent, result) => {
              mapByStudent[result.studentId] = result.enrollments;
              return mapByStudent;
            },
            {}
          );
          this.enrollmentsByStudent.set(enrollmentMap);
          if (results.some((result) => result.failed)) {
            this.enrollmentWarning.set(
              'Some enrollment records could not be loaded. Refresh to try again.'
            );
          }
        },
        error: (error: unknown) => {
          this.loadError.set(
            this.getErrorMessage(error, 'Could not load gradebook data. Check the API connection and retry.')
          );
        },
      });
  }

  addCourse(request: CreateCourseRequest): Observable<Course> {
    return this.api.createCourse(request).pipe(
      tap((course) => {
        this.courses.update((courses) => [...courses, course]);
        this.successMessage.set(`${course.title} was added.`);
      })
    );
  }

  addCourseInstance(request: CreateCourseInstanceRequest): Observable<CourseInstance> {
    return this.api.createCourseInstance(request).pipe(
      tap((instance) => {
        this.courseInstances.update((instances) => [...instances, instance]);
        this.successMessage.set('Course offering was created.');
      })
    );
  }

  enrollStudent(request: EnrollStudentRequest, student: Student): Observable<StudentCourseInstance> {
    return this.api.enrollStudent(request).pipe(
      tap((enrollment) => {
        this.enrollmentsByStudent.update((current) => ({
          ...current,
          [student.studentId]: [...(current[student.studentId] ?? []), enrollment],
        }));
        this.successMessage.set(`${student.firstName} ${student.lastName} was enrolled.`);
      })
    );
  }

  offeringLabel(courseInstanceId: string): string {
    const instance = this.courseInstances().find((item) => item.courseInstanceID === courseInstanceId);
    const course = this.courses().find((item) => item.courseID === instance?.courseID);
    return instance && course
      ? `${course.title} · ${instance.courseTerm} ${instance.courseYear}`
      : 'Course details unavailable';
  }

  addStudent(request: CreateStudentRequest): Observable<Student> {
    return this.api.createStudent(request).pipe(
      tap((student) => {
        this.students.update((students) =>
          [...students, student].sort((left, right) =>
            `${left.lastName} ${left.firstName}`.localeCompare(
              `${right.lastName} ${right.firstName}`
            )
          )
        );
        this.enrollmentsByStudent.update((enrollments) => ({
          ...enrollments,
          [student.studentId]: [],
        }));
        this.successMessage.set(`${student.firstName} ${student.lastName} was added.`);
      })
    );
  }

  updateGrade(request: SetGradeRequest, row: GradebookRow): Observable<void> {
    return this.api.setGrade(request).pipe(
      tap(() => {
        this.enrollmentsByStudent.update((enrollments) => ({
          ...enrollments,
          [row.student.studentId]: (enrollments[row.student.studentId] ?? []).map((enrollment) =>
            enrollment.studentCourseInstanceID === row.enrollment.studentCourseInstanceID
              ? { ...enrollment, grade: request.grade }
              : enrollment
          ),
        }));
        this.successMessage.set('Grade saved.');
      })
    );
  }

  enrollmentCountFor(student: Student): number {
    return this.enrollmentsByStudent()[student.studentId]?.length ?? 0;
  }

  clearSuccessMessage(): void {
    this.successMessage.set('');
  }

  getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse && typeof error.error === 'string' && error.error.trim()) {
      return error.error;
    }

    return fallback;
  }
}
