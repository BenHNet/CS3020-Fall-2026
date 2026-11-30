import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Course, CourseInstance, Student, StudentCourseInstance } from './models';

// Service that makes the HTTP calls to the StudentGradebookAPI.
// Every URL starts with /api, which the dev-server proxy (src/proxy.conf.js) forwards to the Web API.
@Injectable({
  providedIn: 'root'
})
export class GradebookApiService {
  private readonly baseUrl = '/api';

  constructor(private http: HttpClient) { }

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.baseUrl}/Student`);
  }

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.baseUrl}/Course`);
  }

  getCourseInstances(): Observable<CourseInstance[]> {
    return this.http.get<CourseInstance[]>(`${this.baseUrl}/CourseInstance`);
  }

  // All the course instances one student is enrolled in
  getEnrollmentsForStudent(studentId: string): Observable<StudentCourseInstance[]> {
    return this.http.get<StudentCourseInstance[]>(
      `${this.baseUrl}/StudentCourseInstance/student/${studentId}`);
  }

  // All the students enrolled in one course instance
  getEnrollmentsForCourseInstance(courseInstanceId: string): Observable<StudentCourseInstance[]> {
    return this.http.get<StudentCourseInstance[]>(
      `${this.baseUrl}/StudentCourseInstance/course/${courseInstanceId}`);
  }
}
