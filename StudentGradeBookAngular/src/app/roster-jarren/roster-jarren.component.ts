import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, Subscription, catchError, forkJoin, map, of, switchMap } from 'rxjs';

import { Course, CourseInstance, Semester, Student, StudentCourseInstance } from './gradebook-api.models';
import { GradebookApiService } from './gradebook-api.service';

/** The three states any piece of loaded data can be in. The template shows different HTML for each. */
type LoadState = 'loading' | 'ready' | 'error';

/** Options in the filter dropdown next to the search box. */
type GradeFilter = 'all' | 'graded' | 'ungraded';

/** One course instance, with the text needed to show it in the sidebar. */
interface CourseListEntry {
  courseInstance: CourseInstance;
  courseTitle: string;
  termLabel: string;
}

/** Sidebar entries grouped under a heading such as "Fall 2026". */
interface CourseTermGroup {
  termLabel: string;
  entries: CourseListEntry[];
}

/** One row of the roster table: an enrollment joined to its student. */
interface RosterRow {
  enrollment: StudentCourseInstance;
  displayName: string;
  /** "lovelace, ada" — lower case, last name first, used for sorting and searching. */
  sortableName: string;
  initials: string;
  hasGrade: boolean;
}

/** One line in the student details panel: a course the selected student is enrolled in. */
interface StudentEnrollmentSummary {
  enrollment: StudentCourseInstance;
  courseTitle: string;
  termLabel: string;
  hasGrade: boolean;
  isSelectedCourse: boolean;
}

@Component({
  selector: 'app-roster-jarren',
  templateUrl: './roster-jarren.component.html',
  standalone: false,
  styleUrl: './roster-jarren.component.css',
})
export class RosterJarrenComponent implements OnInit, OnDestroy {
  // --- Page-level data: loaded once when the screen opens ---
  pageLoadState: LoadState = 'loading';
  courseTermGroups: CourseTermGroup[] = [];
  selectedCourseEntry: CourseListEntry | null = null;

  // --- Roster for the selected course instance ---
  rosterLoadState: LoadState = 'loading';
  rosterRows: RosterRow[] = [];
  visibleRosterRows: RosterRow[] = [];
  searchText: string = '';
  gradeFilter: GradeFilter = 'all';
  gradedStudentCount: number = 0;
  classAverageGrade: number | null = null;

  // --- Student details panel (opens when a name is clicked) ---
  selectedRosterRow: RosterRow | null = null;
  studentEnrollmentsLoadState: LoadState = 'loading';
  studentEnrollmentSummaries: StudentEnrollmentSummary[] = [];

  // Lookup tables so an ID can be turned into an object without searching a whole array each time.
  private studentsById: Map<string, Student> = new Map<string, Student>();
  private coursesById: Map<string, Course> = new Map<string, Course>();
  private courseEntriesByInstanceId: Map<string, CourseListEntry> = new Map<string, CourseListEntry>();

  // Every time a course is picked, its ID is pushed into this stream (see ngOnInit for why).
  private readonly selectedCourseInstanceIds: Subject<string> = new Subject<string>();
  private rosterSubscription: Subscription | null = null;

  constructor(private readonly gradebookApiService: GradebookApiService) {}

  ngOnInit(): void {
    // switchMap is the important part here. If the user clicks course A and then quickly clicks
    // course B, switchMap throws away the still-running request for A. Without it, a slow response
    // for A could arrive last and the table would show A's students under B's heading.
    this.rosterSubscription = this.selectedCourseInstanceIds
      .pipe(switchMap((courseInstanceId: string) => this.loadEnrollmentsOrNull(courseInstanceId)))
      .subscribe((enrollments: StudentCourseInstance[] | null) => this.showRoster(enrollments));

    this.loadPageData();
  }

  ngOnDestroy(): void {
    // The Subject stream never ends by itself, so stop listening when the screen is closed.
    this.rosterSubscription?.unsubscribe();
  }

  /** Loads the three lists the roster needs for its lookups. Also used by the "Try again" button. */
  loadPageData(): void {
    this.pageLoadState = 'loading';

    // forkJoin sends all three requests at once and waits until every one has answered.
    // Enrollments only contain IDs, so all three lists are needed before any row can be shown.
    forkJoin({
      students: this.gradebookApiService.getStudents(),
      courses: this.gradebookApiService.getCourses(),
      courseInstances: this.gradebookApiService.getCourseInstances(),
    }).subscribe({
      next: (pageData: { students: Student[]; courses: Course[]; courseInstances: CourseInstance[] }) => {
        this.studentsById = new Map<string, Student>(
          pageData.students.map((student: Student) => [student.studentId, student]));
        this.coursesById = new Map<string, Course>(
          pageData.courses.map((course: Course) => [course.courseID, course]));

        this.buildCourseList(pageData.courseInstances);
        this.pageLoadState = 'ready';

        const firstCourseEntry: CourseListEntry | undefined = this.courseTermGroups[0]?.entries[0];
        if (firstCourseEntry !== undefined) {
          this.selectCourse(firstCourseEntry);
        }
      },
      error: () => {
        this.pageLoadState = 'error';
      },
    });
  }

  selectCourse(courseEntry: CourseListEntry): void {
    this.selectedCourseEntry = courseEntry;
    this.rosterLoadState = 'loading';
    this.searchText = '';
    this.gradeFilter = 'all';
    this.closeStudentDetails();
    this.selectedCourseInstanceIds.next(courseEntry.courseInstance.courseInstanceID);
  }

  retryRoster(): void {
    if (this.selectedCourseEntry !== null) {
      this.selectCourse(this.selectedCourseEntry);
    }
  }

  onSearchTextChanged(newSearchText: string): void {
    this.searchText = newSearchText;
    this.applyRosterFilters();
  }

  onGradeFilterChanged(newGradeFilter: string): void {
    this.gradeFilter = newGradeFilter as GradeFilter;
    this.applyRosterFilters();
  }

  /** Opens the details panel and loads every course the student is enrolled in. */
  openStudentDetails(rosterRow: RosterRow): void {
    this.selectedRosterRow = rosterRow;
    this.studentEnrollmentsLoadState = 'loading';
    this.studentEnrollmentSummaries = [];

    const requestedStudentId: string = rosterRow.enrollment.studentID;
    this.gradebookApiService.getEnrollmentsForStudent(requestedStudentId).subscribe({
      next: (enrollments: StudentCourseInstance[]) => {
        // Ignore the answer if the user has already clicked a different student or closed the panel.
        if (this.selectedRosterRow?.enrollment.studentID !== requestedStudentId) {
          return;
        }
        this.studentEnrollmentSummaries = enrollments.map(
          (enrollment: StudentCourseInstance) => this.buildStudentEnrollmentSummary(enrollment));
        this.studentEnrollmentsLoadState = 'ready';
      },
      error: () => {
        if (this.selectedRosterRow?.enrollment.studentID === requestedStudentId) {
          this.studentEnrollmentsLoadState = 'error';
        }
      },
    });
  }

  // Escape closes the panel, which is what people expect from a side panel or dialog.
  @HostListener('document:keydown.escape')
  closeStudentDetails(): void {
    this.selectedRosterRow = null;
  }

  /** Shows the first 8 characters of a GUID, which is enough to tell students apart on screen. */
  shortenId(fullId: string): string {
    return fullId.substring(0, 8);
  }

  /** Returns null instead of failing, so one failed request does not end the whole stream. */
  private loadEnrollmentsOrNull(courseInstanceId: string): Observable<StudentCourseInstance[] | null> {
    return this.gradebookApiService.getEnrollmentsForCourseInstance(courseInstanceId).pipe(
      map((enrollments: StudentCourseInstance[]) => enrollments as StudentCourseInstance[] | null),
      catchError(() => of(null)));
  }

  private showRoster(enrollments: StudentCourseInstance[] | null): void {
    if (enrollments === null) {
      this.rosterLoadState = 'error';
      return;
    }

    this.rosterRows = enrollments
      .map((enrollment: StudentCourseInstance) => this.buildRosterRow(enrollment))
      .sort((firstRow: RosterRow, secondRow: RosterRow) =>
        firstRow.sortableName.localeCompare(secondRow.sortableName));

    const gradedRows: RosterRow[] = this.rosterRows.filter((rosterRow: RosterRow) => rosterRow.hasGrade);
    this.gradedStudentCount = gradedRows.length;

    let gradeTotal: number = 0;
    for (const gradedRow of gradedRows) {
      gradeTotal += gradedRow.enrollment.grade;
    }
    this.classAverageGrade = gradedRows.length > 0 ? gradeTotal / gradedRows.length : null;

    this.applyRosterFilters();
    this.rosterLoadState = 'ready';
  }

  /** The client-side join: turns an enrollment (IDs only) into something a person can read. */
  private buildRosterRow(enrollment: StudentCourseInstance): RosterRow {
    const student: Student | undefined = this.studentsById.get(enrollment.studentID);

    // A student could be deleted while still enrolled, so the lookup is allowed to come back empty.
    if (student === undefined) {
      return {
        enrollment,
        displayName: 'Unknown student',
        sortableName: 'unknown student',
        initials: '?',
        hasGrade: enrollment.grade > 0,
      };
    }

    return {
      enrollment,
      displayName: `${student.firstName} ${student.lastName}`,
      sortableName: `${student.lastName}, ${student.firstName}`.toLowerCase(),
      initials: (student.firstName.charAt(0) + student.lastName.charAt(0)).toUpperCase(),
      // The API stores "no grade yet" as 0, so a real grade of 0 cannot be told apart from ungraded.
      hasGrade: enrollment.grade > 0,
    };
  }

  private applyRosterFilters(): void {
    const normalizedSearchText: string = this.searchText.trim().toLowerCase();

    this.visibleRosterRows = this.rosterRows.filter((rosterRow: RosterRow) => {
      const matchesSearch: boolean = normalizedSearchText.length === 0
        || rosterRow.displayName.toLowerCase().includes(normalizedSearchText)
        || rosterRow.sortableName.includes(normalizedSearchText);
      const matchesGradeFilter: boolean = this.gradeFilter === 'all'
        || (this.gradeFilter === 'graded' && rosterRow.hasGrade)
        || (this.gradeFilter === 'ungraded' && !rosterRow.hasGrade);
      return matchesSearch && matchesGradeFilter;
    });
  }

  private buildCourseList(courseInstances: CourseInstance[]): void {
    // Newest term first: sort by year, then by semester within the year (Fall, Summer, Spring).
    const sortedCourseInstances: CourseInstance[] = [...courseInstances].sort(
      (firstInstance: CourseInstance, secondInstance: CourseInstance) =>
        secondInstance.courseYear - firstInstance.courseYear
        || secondInstance.courseTerm - firstInstance.courseTerm);

    this.courseTermGroups = [];
    this.courseEntriesByInstanceId = new Map<string, CourseListEntry>();

    for (const courseInstance of sortedCourseInstances) {
      const courseEntry: CourseListEntry = {
        courseInstance,
        courseTitle: this.getCourseTitle(courseInstance.courseID),
        termLabel: `${Semester[courseInstance.courseTerm]} ${courseInstance.courseYear}`,
      };
      this.courseEntriesByInstanceId.set(courseInstance.courseInstanceID, courseEntry);

      // The list is already sorted, so a new group is only needed when the term label changes.
      const lastGroup: CourseTermGroup | undefined = this.courseTermGroups[this.courseTermGroups.length - 1];
      if (lastGroup !== undefined && lastGroup.termLabel === courseEntry.termLabel) {
        lastGroup.entries.push(courseEntry);
      } else {
        this.courseTermGroups.push({ termLabel: courseEntry.termLabel, entries: [courseEntry] });
      }
    }
  }

  private getCourseTitle(courseId: string): string {
    const course: Course | undefined = this.coursesById.get(courseId);
    // GET /Course returns nothing on this branch (there is no way to create a course through the API yet),
    // so fall back to a readable placeholder built from the course ID.
    return course?.title ?? `Course ${this.shortenId(courseId)}`;
  }

  private buildStudentEnrollmentSummary(enrollment: StudentCourseInstance): StudentEnrollmentSummary {
    const courseEntry: CourseListEntry | undefined =
      this.courseEntriesByInstanceId.get(enrollment.courseInstanceID);

    return {
      enrollment,
      courseTitle: courseEntry?.courseTitle ?? 'Unknown course',
      termLabel: courseEntry?.termLabel ?? '',
      hasGrade: enrollment.grade > 0,
      isSelectedCourse:
        enrollment.courseInstanceID === this.selectedCourseEntry?.courseInstance.courseInstanceID,
    };
  }
}
