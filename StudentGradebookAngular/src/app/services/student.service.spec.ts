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


  getStudent(id: string): Observable<Student> {
    return this.http.get<Student>(`$'/api/Student'/${id}`);
  }

  addStudent(student: Partial<Student>): Observable<Student> {
    return this.http.post<Student>('/api/Student', student);
  }

  updateStudent(id: string, student: Student): Observable<void> {
    return this.http.put<void>(`$'/api/Student'/${id}`, student);
  }

  deleteStudent(id: string): Observable<void> {
    return this.http.delete<void>(`$'/api/Student'/${id}`);
  }
}