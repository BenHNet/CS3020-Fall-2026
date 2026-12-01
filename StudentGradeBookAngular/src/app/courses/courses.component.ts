import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';

interface Course {
  courseID: string;
  title: string | null;
  description: string | null;
}

@Component({
  selector: 'app-courses',
  standalone: false,
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.css'
})
export class CoursesComponent implements OnInit {
  private readonly http = inject(HttpClient);

  courses: Course[] = [];
  status: 'loading' | 'ready' | 'error' = 'loading';

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.status = 'loading';

    this.http.get<Course[]>('/Course').subscribe({
      next: (courses) => {
        this.courses = courses;
        this.status = 'ready';
      },
      error: () => {
        this.status = 'error';
      }
    });
  }
}
