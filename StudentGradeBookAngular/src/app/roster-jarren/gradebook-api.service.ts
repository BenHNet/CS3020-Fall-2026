import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Course, CourseInstance, Student, StudentCourseInstance } from './gradebook-api.models';

/**
 * The one place that knows the API's URLs.
 *
 * A service is to Angular what a manager class is to the API: components ask it for data and never
 * build URLs themselves. `providedIn: 'root'` registers it as a singleton, like `AddSingleton` in
 * Program.cs, so no change to app.module.ts is needed.
 *
 * Every method returns an Observable. Nothing is sent until something subscribes to it.
 */
@Injectable({ providedIn: 'root' })
export class GradebookApiService {
  private readonly apiBaseUrl: string = 'http://localhost:5002';

  constructor(private readonly httpClient: HttpClient) {}

  getStudents(): Observable<Student[]> {
    return this.httpClient.get<Student[]>(`${this.apiBaseUrl}/Student`);
  }

  getCourses(): Observable<Course[]> {
    return this.httpClient.get<Course[]>(`${this.apiBaseUrl}/Course`);
  }

  getCourseInstances(): Observable<CourseInstance[]> {
    return this.httpClient.get<CourseInstance[]>(`${this.apiBaseUrl}/CourseInstance`);
  }

  getEnrollmentsForCourseInstance(courseInstanceId: string): Observable<StudentCourseInstance[]> {
    return this.httpClient.get<StudentCourseInstance[]>(
      `${this.apiBaseUrl}/StudentCourseInstance/course/${courseInstanceId}`);
  }

  getEnrollmentsForStudent(studentId: string): Observable<StudentCourseInstance[]> {
    return this.httpClient.get<StudentCourseInstance[]>(
      `${this.apiBaseUrl}/StudentCourseInstance/student/${studentId}`);
  }
}
