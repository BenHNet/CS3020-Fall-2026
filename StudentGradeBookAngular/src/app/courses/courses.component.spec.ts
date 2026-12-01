import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoursesComponent } from './courses.component';

describe('CoursesComponent', () => {
  let fixture: ComponentFixture<CoursesComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CoursesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CoursesComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('loads and displays courses', () => {
    expect(page.textContent).toContain('Loading courses');
    const request = http.expectOne('/Course');
    expect(request.request.method).toBe('GET');
    request.flush([
      { courseID: '1', title: 'Software Engineering', description: 'Team projects' },
      { courseID: '2', title: 'Databases', description: 'Relational design' }
    ]);
    fixture.detectChanges();
    expect(page.querySelectorAll('tbody tr').length).toBe(2);
    expect(page.querySelector('tbody')?.textContent).toContain('Software Engineering');
    expect(page.querySelector('tbody')?.textContent).toContain('Relational design');
  });

  it('retries a failed request and shows the empty gradebook state', () => {
    http.expectOne('/Course').flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Couldn’t load courses');

    page.querySelector('button')?.click();
    http.expectOne('/Course').flush([]);
    fixture.detectChanges();
    expect(page.textContent).toContain('There are no courses in the gradebook yet.');
  });
});
