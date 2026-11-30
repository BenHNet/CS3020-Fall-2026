import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

import { StudentCourseInstancesComponent } from './student-course-instances.component';
import { Semester } from '../models/gradebook.models';

describe('StudentCourseInstancesComponent', () => {
  let fixture: ComponentFixture<StudentCourseInstancesComponent>;
  let component: StudentCourseInstancesComponent;
  let http: HttpTestingController;
  const snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

  const ada = { studentId: 's1', firstName: 'Ada', lastName: 'Lovelace' };
  const section = { courseInstanceID: 'ci1', courseID: 'c1', courseTerm: Semester.Fall, courseYear: 2026 };
  const enrollment = { studentCourseInstanceID: 'e1', studentID: 's1', courseInstanceID: 'ci1', grade: 88 };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StudentCourseInstancesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MatSnackBar, useValue: snackBar },
      ],
      // Material components aren't needed to test the component's logic.
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentCourseInstancesComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges(); // ngOnInit -> lookup requests

    http.expectOne('/api/Student').flush([ada]);
    http.expectOne('/api/Course').flush([{ courseID: 'c1', title: 'CS 3020', description: '' }]);
    http.expectOne('/api/CourseInstance').flush([section]);
  });

  afterEach(() => http.verify());

  it('loads students and course sections with readable labels', () => {
    expect(component.students.length).toBe(1);
    expect(component.studentName(ada)).toBe('Lovelace, Ada');
    expect(component.sectionLabel(section)).toBe('CS 3020 · Fall 2026');
  });

  it('shows a student\'s enrollments joined with course info', () => {
    component.onStudentSelected('s1');
    http.expectOne('/api/StudentCourseInstance/student/s1').flush([{ ...enrollment }]);

    expect(component.studentRows.length).toBe(1);
    expect(component.studentRows[0].courseLabel).toBe('CS 3020');
    expect(component.studentRows[0].term).toBe('Fall');
    expect(component.average(component.studentRows)).toBe(88);
  });

  it('shows a course section roster', () => {
    component.onCourseInstanceSelected('ci1');
    http.expectOne('/api/StudentCourseInstance/course/ci1').flush([{ ...enrollment }]);

    expect(component.courseRows[0].studentName).toBe('Lovelace, Ada');
  });

  it('saves an edited grade with PUT', () => {
    component.onStudentSelected('s1');
    http.expectOne('/api/StudentCourseInstance/student/s1').flush([{ ...enrollment }]);
    const row = component.studentRows[0];

    component.startEdit(row);
    component.editGrade = 93.25;
    component.saveEdit(row);

    const req = http.expectOne('/api/StudentCourseInstance');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ studentID: 's1', courseInstanceID: 'ci1', grade: 93.3 });
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(row.enrollment.grade).toBe(93.3);
    expect(component.editingId).toBeNull();
  });

  it('does not send a grade outside 0-100', () => {
    component.onStudentSelected('s1');
    http.expectOne('/api/StudentCourseInstance/student/s1').flush([{ ...enrollment }]);
    const row = component.studentRows[0];

    component.startEdit(row);
    component.editGrade = 150;
    component.saveEdit(row);

    http.expectNone('/api/StudentCourseInstance');
    expect(component.editGradeValid).toBeFalse();
  });

  it('falls back to a short ID when a course title is unknown', () => {
    expect(component.courseLabel('abcdef12-0000-0000-0000-000000000000')).toBe('Course abcdef12');
  });

  it('maps letter grades', () => {
    expect([95, 85, 75, 65, 10].map(g => component.letterGrade(g))).toEqual(['A', 'B', 'C', 'D', 'F']);
  });
});
