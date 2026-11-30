import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/dashboard-page.component').then((module) => module.DashboardPage),
  },
  {
    path: 'students',
    loadComponent: () => import('./pages/students-page.component').then((module) => module.StudentsPage),
  },
  {
    path: 'gradebook',
    loadComponent: () => import('./pages/gradebook-page.component').then((module) => module.GradebookPage),
  },
  {
    path: 'analytics',
    loadComponent: () => import('./pages/analytics-page.component').then((module) => module.AnalyticsPage),
  },
  {
    path: 'courses',
    loadComponent: () => import('./pages/courses-page.component').then((module) => module.CoursesPage),
  },
  {
    path: 'courses/:courseID',
    loadComponent: () => import('./pages/course-detail-page.component').then((module) => module.CourseDetailPage),
  },
  { path: '**', redirectTo: '' },
];
