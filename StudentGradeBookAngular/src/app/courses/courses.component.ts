import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Course {
  courseID: string;
  title: string;
  description: string;
  courseName?: string;
}

@Component({
  selector: 'app-courses',
  standalone: false,
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.css'
})
export class CoursesComponent implements OnInit {
  courses: Course[] = [];
  loading = false;
  errorMessage = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<Course[]>('/Course').subscribe({
      next: (courses) => {
        this.courses = courses;
        this.loading = false;
      },
      error: () => {
        this.errorMessage =
          'Could not load courses. Check that the API is running and try again.';
        this.loading = false;
      }
    });
  }
}