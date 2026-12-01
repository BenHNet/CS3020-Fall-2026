import { Component, OnInit } from '@angular/core';
import { Student } from '../../models/student';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.component.html',
  standalone: false
})
export class StudentListComponent implements OnInit {
  students: Student[] = [];
  searchStudent = '';
  error = '';

  constructor(private service: StudentService) {}

  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.service.getStudents().subscribe({
      next: data => this.students = data,
      error: () => this.error = 'Could not load students'
    });
  }

  remove(studentId: string): void {
    this.service.deleteStudent(studentId).subscribe(() => this.load());
  }
  
}