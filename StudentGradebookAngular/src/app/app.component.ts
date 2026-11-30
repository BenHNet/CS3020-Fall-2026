import { Component, OnInit } from '@angular/core';
import { Student } from './models/student';
import { StudentService } from './services/student.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html', // Point to .html file for organization of data
  standalone: false,
  styleUrl: './app.component.css' // .css file for stylizing
})
export class AppComponent implements OnInit {
  title = 'StudentGradebookAngular';
  students: Student[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(private studentService: StudentService) {}

  // Load students on page start
  ngOnInit(): void {
    this.studentService.getStudents().subscribe({

      // Load students into students list
      next: (students) => {
        this.students = students;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Verify that the API is running.';
        this.isLoading = false;
      }
    });
  }
}
