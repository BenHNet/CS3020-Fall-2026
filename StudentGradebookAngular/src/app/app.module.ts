import { NgModule } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { EnrollmentsComponent } from './enrollments/enrollments.component';

@NgModule({
  declarations: [
    AppComponent,
    EnrollmentsComponent
  ],
  imports: [
    BrowserModule,
    // Needed for [(ngModel)] on the dropdowns
    FormsModule,
    AppRoutingModule
  ],
  providers: [
    // Lets services inject HttpClient to call the Web API
    provideHttpClient()
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
