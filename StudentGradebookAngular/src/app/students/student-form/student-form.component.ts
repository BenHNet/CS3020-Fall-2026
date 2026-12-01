import { Component, EventEmitter, Output } from '@angular/core';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form',
  templateUrl: './student-form.component.html',
  standalone: false
})
export class StudentFormComponent {
  model = { firstName: '', lastName: '' };

  @Output() saved = new EventEmitter<void>();

  constructor(private service: StudentService) {}

  submit(): void {
    this.service.addStudent(this.model).subscribe(() => {
      this.model = { firstName: '', lastName: '' };
      this.saved.emit();
    });
  }
}