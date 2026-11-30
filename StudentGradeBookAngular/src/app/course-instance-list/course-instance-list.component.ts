import { Component, OnInit } from '@angular/core';
import { CourseInstance } from '../models/course-instance';
import { CourseInstanceService } from '../services/course-instance.service';

@Component({
  selector: 'app-course-instance-list',
  templateUrl: './course-instance-list.component.html',
  styleUrl: './course-instance-list.component.css'
})
export class CourseInstanceListComponent implements OnInit {
  courseInstances: CourseInstance[] = [];
  loading = true;
  errorMessage = '';

  constructor(private courseInstanceService: CourseInstanceService) { }

  ngOnInit(): void {
    this.loadCourseInstances();
  }

  loadCourseInstances(): void {
    this.courseInstanceService.getCourseInstances().subscribe({
      next: (data) => {
        this.courseInstances = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading course instances:', error);
        this.errorMessage = 'Unable to load course instances.';
        this.loading = false;
      }
    });
  }
}