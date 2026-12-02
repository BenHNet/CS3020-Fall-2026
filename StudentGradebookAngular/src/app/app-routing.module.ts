import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { StudentCourseInstancesComponent } from './student-course-instances/student-course-instances.component';

const routes: Routes = [
  { path: 'enrollments', component: StudentCourseInstancesComponent },
  { path: '', redirectTo: 'enrollments', pathMatch: 'full' },
  { path: '**', redirectTo: 'enrollments' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
