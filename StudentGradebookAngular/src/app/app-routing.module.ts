import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EnrollmentsComponent } from './enrollments/enrollments.component';

const routes: Routes = [
  // Screen for viewing StudentCourseInstances
  { path: 'enrollments', component: EnrollmentsComponent },
  // Open the enrollments screen by default
  { path: '', redirectTo: 'enrollments', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
