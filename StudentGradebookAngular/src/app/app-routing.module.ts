import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CourseInstanceListComponent } from './course-instance-list/course-instance-list.component';

const routes: Routes = [
  { path: 'course-instances', component: CourseInstanceListComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
