import { Component } from '@angular/core';
import { Injectable } from '@angular/core';
import { signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Course {
  id: number;
  title: string;
  description: string;
}

@Component({
  selector: 'app-screen',
  standalone: false,
  templateUrl: './screen.component.html',
  styleUrl: './screen.component.css',
})
export class ScreenComponent {
  title = 'Course Screen';
  courses = signal<Course[]>([]);
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  private apiUrl = '/api/courses';

  constructor(private http: HttpClient) { }

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(this.apiUrl);
  }
}
export class CourseComponent {
  courses = signal<Course[]>([]);

  constructor(private courseService: CourseService) {
    this.courseService.getCourses().subscribe({
      next: (data) => this.courses.set(data),
      error: (err) => console.error('Error fetching courses', err)
    });
  }
}