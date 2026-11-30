import { Component, OnInit } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { GradebookApiService } from '../gradebook-api.service';
import { Course, CourseInstance, Student, StudentCourseInstance } from '../models';

// Screen for viewing StudentCourseInstances (enrollments).
// The API can only look enrollments up by student or by course instance,
// so the user picks one of those and the matching enrollments are shown in a table.
@Component({
  selector: 'app-enrollments',
  templateUrl: './enrollments.component.html',
  standalone: false,
  styleUrl: './enrollments.component.css'
})
export class EnrollmentsComponent implements OnInit {
  // Lists used to fill the dropdowns and to turn IDs into readable names
  students: Student[] = [];
  courses: Course[] = [];
  courseInstances: CourseInstance[] = [];

  // What the user has chosen to look up
  viewBy: 'student' | 'course' = 'student';
  selectedId = '';

  // The enrollments returned by the API for the current selection
  enrollments: StudentCourseInstance[] = [];

  // Flags the template uses to show loading and error messages
  loadingLists = true;
  loadingEnrollments = false;
  // True when the students / courses lists could not be loaded, so there is nothing to pick from
  listsFailed = false;
  // Set when loading the enrollments for the current selection fails
  errorMessage = '';

  private readonly semesterNames = ['Spring', 'Summer', 'Fall'];

  // The enrollments request that is currently running, if any.
  // Kept so it can be cancelled when the user changes the selection before it finishes.
  private enrollmentsRequest?: Subscription;

  constructor(private api: GradebookApiService) { }

  ngOnInit(): void {
    // Load students, courses and course instances together before showing the dropdowns
    forkJoin({
      students: this.api.getStudents(),
      courses: this.api.getCourses(),
      courseInstances: this.api.getCourseInstances()
    }).subscribe({
      next: result => {
        this.students = result.students;
        this.courses = result.courses;
        this.courseInstances = result.courseInstances;
        this.loadingLists = false;
      },
      error: () => {
        this.listsFailed = true;
        this.loadingLists = false;
      }
    });
  }

  // Called when the user switches between "Student" and "Course instance"
  onViewByChange(): void {
    this.cancelEnrollmentsRequest();
    this.selectedId = '';
    this.enrollments = [];
    this.errorMessage = '';
  }

  // Called when the user picks a student or course instance from the dropdown
  loadEnrollments(): void {
    // Drop any older request so a slow response can't overwrite the newer selection
    this.cancelEnrollmentsRequest();
    this.enrollments = [];
    this.errorMessage = '';

    if (this.selectedId === '') {
      return;
    }

    const request = this.viewBy === 'student'
      ? this.api.getEnrollmentsForStudent(this.selectedId)
      : this.api.getEnrollmentsForCourseInstance(this.selectedId);

    this.loadingEnrollments = true;
    this.enrollmentsRequest = request.subscribe({
      next: enrollments => {
        this.enrollments = enrollments;
        this.loadingEnrollments = false;
      },
      error: () => {
        this.errorMessage = 'Could not load the enrollments. Please try again.';
        this.loadingEnrollments = false;
      }
    });
  }

  // Stops the running enrollments request (if there is one) and clears the loading flag
  private cancelEnrollmentsRequest(): void {
    this.enrollmentsRequest?.unsubscribe();
    this.enrollmentsRequest = undefined;
    this.loadingEnrollments = false;
  }

  // "Last, First" for a student ID, or the raw ID if that student isn't in the list
  studentName(studentId: string): string {
    const student = this.students.find(s => s.studentId === studentId);
    return student ? `${student.lastName}, ${student.firstName}` : `Unknown student (${studentId})`;
  }

  // Readable label for a course instance, e.g. "Intro to C# - Fall 2026"
  courseInstanceLabel(courseInstanceId: string): string {
    const instance = this.courseInstances.find(ci => ci.courseInstanceID === courseInstanceId);
    if (!instance) {
      return `Unknown course instance (${courseInstanceId})`;
    }

    const course = this.courses.find(c => c.courseID === instance.courseID);
    const term = `${this.semesterNames[instance.courseTerm] ?? 'Unknown term'} ${instance.courseYear}`;

    // Fall back to a short piece of the course ID if the course title can't be found
    const title = course ? course.title : `Course ${instance.courseID.substring(0, 8)}`;
    return `${title} - ${term}`;
  }
}
