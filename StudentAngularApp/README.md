# Student Gradebook

An Angular 21 teacher workspace for browsing students, managing courses and course offerings, enrolling students, and recording grades. The interface uses PrimeNG and PrimeIcons, with lazy-loaded Overview, Students, Gradebook, and Courses routes.

## Run locally

Start the API from the repository root using the HTTPS profile configured as the Angular proxy target:

```powershell
dotnet run --project StudentGradebookAPI\StudentGradebookAPI.csproj --launch-profile https
```

Then start the Angular app:

```powershell
cd StudentAngularApp
npm install
npm start
```

Open `http://127.0.0.1:57538/`. The Angular development server proxies `/api/*` to `https://localhost:7072`, so the API must be running with the HTTPS profile for student and grade data to load. If the API is still starting when the app opens, the initial data load automatically retries temporary connection and server errors; after retries are exhausted, the UI shows an error with a retry action.

## Available screens

- **Overview:** student and enrollment counts, supported grade range, and shortcuts to the main tasks.
- **Students:** searchable directory, add-student form, course enrollment, and student profiles.
- **Courses:** create courses and schedule course offerings for a term and year.
- **Gradebook:** searchable enrollment records with validated grade editing (0–100); courses show their titles and terms.

## Current API limits

Courses, course offerings, and enrollments are stored in JSON files under the API's `GradebookData` directory. A newly enrolled student has a `null` grade and is displayed as **Ungraded**; an explicitly recorded `0` remains a valid grade. The UI does not calculate averages or grade-status summaries.

## Build and test

```powershell
npm run build
npm test -- --watch=false
```
