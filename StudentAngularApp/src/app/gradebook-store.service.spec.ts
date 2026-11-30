import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { defer, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateStudentRequest, GradebookApi, SetGradeRequest, Student, StudentCourseInstance } from './gradebook-api.service';
import { GradebookRow, GradebookStore } from './gradebook-store.service';

describe('GradebookStore workflows', () => {
  const student: Student = { studentId: 'student-test-1', firstName: 'Alex', lastName: 'Morgan' };
  const enrollment: StudentCourseInstance = {
    studentCourseInstanceID: 'enrollment-test-1',
    studentID: student.studentId,
    courseInstanceID: 'offering-test-1',
    grade: null,
  };

  let store: GradebookStore;
  let createStudent: ReturnType<typeof vi.fn>;
  let setGrade: ReturnType<typeof vi.fn>;
  let getStudents: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    createStudent = vi.fn((request: CreateStudentRequest) => of({ ...student, ...request }));
    setGrade = vi.fn((_request: SetGradeRequest) => of(void 0));
    getStudents = vi.fn(() => of([student]));

    TestBed.configureTestingModule({
      providers: [
        GradebookStore,
        {
          provide: GradebookApi,
          useValue: {
            createStudent,
            setGrade,
            getStudents,
            getCourses: vi.fn(() => of([])),
            getCourseInstances: vi.fn(() => of([])),
            getStudentEnrollments: vi.fn(() => of([])),
          },
        },
      ],
    });
    store = TestBed.inject(GradebookStore);
  });

  it('adds a student using only the isolated API mock', () => {
    store.addStudent({ firstName: 'Alex', lastName: 'Morgan' }).subscribe();

    expect(createStudent).toHaveBeenCalledWith({ firstName: 'Alex', lastName: 'Morgan' });
    expect(store.students()).toEqual([student]);
    expect(store.enrollmentsByStudent()[student.studentId]).toEqual([]);
  });

  it('retries transient API errors during the initial load', async () => {
    vi.useFakeTimers();
    let attempts = 0;
    getStudents.mockReturnValueOnce(
      defer(() =>
        attempts++ === 0
          ? throwError(() => new HttpErrorResponse({ status: 0, statusText: 'Network error' }))
          : of([student])
      )
    );

    try {
      store.loadData();
      await vi.advanceTimersByTimeAsync(500);

      expect(attempts).toBe(2);
      expect(store.students()).toEqual([student]);
      expect(store.loadError()).toBe('');
      expect(store.loading()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('saves an explicit zero grade and preserves the distinction from ungraded', () => {
    const row: GradebookRow = { student, enrollment };
    store.students.set([student]);
    store.enrollmentsByStudent.set({ [student.studentId]: [enrollment] });

    store.updateGrade(
      { studentID: student.studentId, courseInstanceID: enrollment.courseInstanceID, grade: 0 },
      row
    ).subscribe();

    expect(setGrade).toHaveBeenCalledWith({
      studentID: student.studentId,
      courseInstanceID: enrollment.courseInstanceID,
      grade: 0,
    });
    expect(store.gradeRows()[0].enrollment.grade).toBe(0);
    expect(enrollment.grade).toBeNull();
  });
});
