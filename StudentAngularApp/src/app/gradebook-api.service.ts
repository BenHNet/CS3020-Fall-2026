import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Student {
  studentId: string;
  firstName: string;
  lastName: string;
}

export interface StudentCourseInstance {
  studentCourseInstanceID: string;
  studentID: string;
  courseInstanceID: string;
  grade: number | null;
}

export interface Course {
  courseID: string;
  title: string;
  description: string;
}

export type CourseTerm = 'Spring' | 'Summer' | 'Fall';

export interface CourseInstance {
  courseInstanceID: string;
  courseID: string;
  courseTerm: CourseTerm;
  courseYear: number;
}

export interface CreateCourseRequest {
  title: string;
  description: string;
}

export interface CreateCourseInstanceRequest {
  courseID: string;
  courseTerm: CourseTerm;
  courseYear: number;
}

export interface EnrollStudentRequest {
  studentID: string;
  courseInstanceID: string;
}

export interface CreateStudentRequest {
  firstName: string;
  lastName: string;
}

export interface SetGradeRequest {
  studentID: string;
  courseInstanceID: string;
  grade: number;
}

@Injectable({ providedIn: 'root' })
export class GradebookApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api';

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.baseUrl}/Student`);
  }

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.baseUrl}/Course`);
  }

  createCourse(request: CreateCourseRequest): Observable<Course> {
    return this.http.post<Course>(`${this.baseUrl}/Course`, request);
  }

  getCourseInstances(): Observable<CourseInstance[]> {
    return this.http.get<CourseInstance[]>(`${this.baseUrl}/CourseInstance`);
  }

  createCourseInstance(request: CreateCourseInstanceRequest): Observable<CourseInstance> {
    return this.http.post<CourseInstance>(`${this.baseUrl}/CourseInstance`, request);
  }

  createStudent(request: CreateStudentRequest): Observable<Student> {
    return this.http.post<Student>(`${this.baseUrl}/Student`, request);
  }

  getStudentEnrollments(studentId: string): Observable<StudentCourseInstance[]> {
    return this.http.get<StudentCourseInstance[]>(
      `${this.baseUrl}/StudentCourseInstance/student/${studentId}`
    );
  }

  setGrade(request: SetGradeRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/StudentCourseInstance`, request);
  }

  enrollStudent(request: EnrollStudentRequest): Observable<StudentCourseInstance> {
    return this.http.post<StudentCourseInstance>(`${this.baseUrl}/StudentCourseInstance`, request);
  }
}
