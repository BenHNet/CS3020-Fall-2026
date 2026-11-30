import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { App } from './app/app';
import { routes } from './app/app.routes';
import { createGradebookPreset, readPaletteChoice } from './app/gradebook-theme';

bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    providePrimeNG({
      theme: {
        preset: createGradebookPreset(readPaletteChoice()),
        options: {
          darkModeSelector: '.app-dark',
        },
      },
    }),
  ],
}).catch((error: unknown) => console.error(error));
