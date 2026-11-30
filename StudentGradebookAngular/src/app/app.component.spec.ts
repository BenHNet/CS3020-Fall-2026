import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { AppComponent } from './app.component';
import { CoursesComponent } from './courses/courses.component';

describe('Courses screen', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AppComponent,
        CoursesComponent
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('shows courses returned by the API', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const request = http.expectOne('/Course');
    expect(request.request.method).toBe('GET');

    request.flush([
      {
        courseID: '11111111-1111-1111-1111-111111111111',
        title: 'CS 3020',
        description: 'Advanced programming with C#'
      }
    ]);

    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('Courses');
    expect(page.querySelector('tbody')?.textContent).toContain('CS 3020');
    expect(page.querySelector('tbody')?.textContent)
      .toContain('Advanced programming with C#');
  });

  it('shows a message when there are no courses', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    http.expectOne('/Course').flush([]);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('No courses are available yet.');
  });

  it('shows an error when the request fails', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    http.expectOne('/Course').flush('Unavailable', {
      status: 503,
      statusText: 'Service Unavailable'
    });

    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('[role="alert"]')?.textContent)
      .toContain('Could not load courses.');
  });
});