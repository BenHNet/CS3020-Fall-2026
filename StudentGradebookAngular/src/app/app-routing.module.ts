import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RosterJarrenComponent } from './roster-jarren/roster-jarren.component';

const routes: Routes = [
  { path: 'roster-jarren', component: RosterJarrenComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
