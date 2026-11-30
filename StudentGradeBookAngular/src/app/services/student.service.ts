import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Student } from '../models/student';

@Injectable({ providedIn: 'root' })
export class StudentService {
  constructor(private http: HttpClient) {}

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>('/api/Student');
  }


  getStudent(studentId: string): Observable<Student> {
    return this.http.get<Student>(`/api/Student/${studentId}`);
  }

  addStudent(student: Partial<Student>): Observable<Student> {
    return this.http.post<Student>('/api/Student', student);
  }

  updateStudent(studentId: string, student: Student): Observable<void> {
    return this.http.put<void>(`/api/Student/${studentId}`, student);
  }

  deleteStudent(studentId: string): Observable<void> {
    return this.http.delete<void>(`/api/Student/${studentId}`);
  }
}