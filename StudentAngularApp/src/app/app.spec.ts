import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { GradebookStore } from './gradebook-store.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: GradebookStore,
          useValue: {
            loadData: () => undefined,
            loading: signal(false),
            loadError: signal(''),
            enrollmentWarning: signal(''),
            successMessage: signal(''),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the gradebook workspace', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('[aria-label="Main"]')).toBeTruthy();
    expect(compiled.querySelector('.brand-copy strong')?.textContent).toContain('Gradebook');
  });
});
