import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Course,
  CourseInstance,
  SetGradeRequest,
  Student,
  StudentCourseInstance,
} from '../models/gradebook.models';

// All calls go to /api/..., which the dev-server proxy (proxy.conf.js) forwards to the API.
@Injectable({ providedIn: 'root' })
export class GradebookService {
  private readonly baseUrl = '/api';

  constructor(private http: HttpClient) {}

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.baseUrl}/Student`);
  }

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.baseUrl}/Course`);
  }

  getCourseInstances(): Observable<CourseInstance[]> {
    return this.http.get<CourseInstance[]>(`${this.baseUrl}/CourseInstance`);
  }

  getEnrollmentsForStudent(studentId: string): Observable<StudentCourseInstance[]> {
    return this.http.get<StudentCourseInstance[]>(
      `${this.baseUrl}/StudentCourseInstance/student/${studentId}`);
  }

  getEnrollmentsForCourseInstance(courseInstanceId: string): Observable<StudentCourseInstance[]> {
    return this.http.get<StudentCourseInstance[]>(
      `${this.baseUrl}/StudentCourseInstance/course/${courseInstanceId}`);
  }

  setGrade(request: SetGradeRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/StudentCourseInstance`, request);
  }
}
