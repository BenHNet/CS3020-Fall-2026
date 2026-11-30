import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-course-instances',
  templateUrl: './course-instances.component.html',
  styleUrl: './course-instances.component.css',
  standalone: false
})
export class CourseInstancesComponent implements OnInit {

  courseInstances: any[] = [];
  errorMessage = '';

  private apiUrl = 'http://localhost:5002/CourseInstance';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.courseInstances = data;
      },
      error: (error) => {
        console.error('Error loading course instances:', error);
        this.errorMessage = 'Could not load course instances.';
      }
    });
  }
}