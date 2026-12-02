import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CourseInstance } from '../models/course-instance';

@Injectable({
  providedIn: 'root'
})
export class CourseInstanceService {
  private readonly apiUrl = 'https://localhost:7123/CourseInstance';

  constructor(private http: HttpClient) { }

  getCourseInstances(): Observable<CourseInstance[]> {
    return this.http.get<CourseInstance[]>(this.apiUrl);
  }
}