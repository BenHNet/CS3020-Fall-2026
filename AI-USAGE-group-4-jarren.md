# How AI was used for the Sprint 3 class roster screen

**Branch:** `group-4-jarren` (Group 4) · **Date of session:** November 29, 2026
**Tool:** Claude Code (Fable 5.2 Medium), running inside VS Code with access to the local repository and a terminal.

This document is a record of one working session. It shows what Jarren asked for, what the AI (Claude) decided
and why, the questions that came up, and an explanation of the code that was produced. Prompts are quoted as
typed, including typos.

## The assignment

> Once you have the projects running. Each team member should create their own branch off of the Group branch.
> Then each member should add a screen to the Angular project to view StudentsCourseInstances for the next Sprint.
> I am leaving this vague on purpose because I want each member to take a stab at this and then we will review the
> different implementations in class after the break. Please have fun with this.

## What was built

A **class roster** screen at `/roster-jarren`, laid out like the People page of Canvas LMS:

- A sidebar listing course instances, grouped by term.
- A roster table for the selected course instance: avatar, name, student ID, section, role and grade.
- A search box and a Graded / Not graded filter, plus a student count, graded count and class average.
- A side panel that opens when a name is clicked and lists every course that student is enrolled in.

It uses both enrollment endpoints: `GET /StudentCourseInstance/course/{id}` for the roster and
`GET /StudentCourseInstance/student/{id}` for the side panel.

## Total cost?
# $5.34

## Ground rules set before the session

Jarren keeps a notes file (`CLAUDE.md`, local only, not committed) that the AI reads at the start of every
session. The rules in it that shaped this work:

- "Do not change files without asking first. Explain, propose, and wait for my OK."
- "Use explicit types and descriptive names (no single-letter variables), in C# and TypeScript alike."
- "Explain the *why*. This is a class project and I'm using it to study."

## Session timeline

### 1. Audit the branch before touching anything

**Prompt:** "Read CLAUDE.md. Then check the current state of the branch against what it says (endpoints, CORS,
Angular structure) and tell me what's changed. Don't edit anything yet."

**What Claude did:** read the controllers, `Program.cs`, the Angular app files and the git state, changing nothing.

**What it reported:**

- The code matched the notes: same endpoints, no CORS configured, Angular still the untouched template.
- The local setup had drifted: the branch was named `jarren` instead of following the `group-4-<name>` convention,
  Node was v26 instead of the planned v22, and `package-lock.json` had an accidental rewrite of about 13,000 lines.
- Nobody in Group 4 had pushed Sprint 3 work yet, so the CORS question was still open.

### 2. Branch setup

**Prompt:** "Completed siggested next steps"

**What Claude did:** checked instead of assuming, and found that none of the three steps had actually taken effect.
It reported that and listed the exact commands with what each one does.

**Prompt:** "Please complete the next steps for me. 1-3. Make the name jarren instead of koda. You can run the
commands"

**What Claude did:**

- Discarded the `package-lock.json` rewrite.
- Renamed the branch to `group-4-jarren` and pushed it to GitHub with tracking set up.
- Started the Angular dev server to confirm it runs on Node 26. It does, so no reinstall was needed.

### 3. Planning

**Prompt:** (the assignment text above) "Lets plan out the steps"

**What Claude did:** laid out a ten-step plan and asked for two decisions before starting. See
[Questions and answers](#questions-and-answers).

### 4. Building the screen

**Prompt:** "Lets do the class roster. I would like a screen where I can view class rosters. My university uses
Canvas LMS. Lets base the UI on this as my instructor believes they use a similar architecture as what we are
trying the make. Find visuals of it online to use as a reference. You have permission to make changes in the local
project branch group-4-jarren"

**What Claude did:**

1. **Found reference screenshots** of the Canvas People page in two university help guides
   ([VCU](https://learningsystems.vcu.edu/canvas/instructors/accessing-canvas-at-vcu/managing-your-course-roster/people-page-overview/view-people/),
   [MiraCosta](https://tic.miracosta.edu/?p=3502)) and looked at them to copy the layout: course navigation on the
   left with a term label, a search box beside a filter dropdown, a striped table, and a details card that opens
   from a student's name.
2. **Ran the API and read its real JSON** before writing any TypeScript, so the property names were copied from
   actual responses and not guessed.
3. **Wrote the code** described in [Code overview](#code-overview).
4. **Tested it** by driving a headless browser through the screen against the running API. See
   [How it was verified](#how-it-was-verified).

### 5. Explanation

**Prompt:** "Give a brief overview of each of the main scripts you added that were needed to create this view in
the angular project. Exlpain the core parts of each script and what key lines are doing. We wnat to understand what
has been done."

The answer is reproduced in [Code overview](#code-overview).

## Questions and answers

| Claude asked | Jarren answered |
|---|---|
| Which screen to build? Recommended a class roster (pick a course instance, see its students and grades) because an endpoint for it already exists, while an "all enrollments" table has no endpoint. | "Lets do the class roster," with the extra direction to base the look on Canvas LMS. |
| How to get past CORS? Recommended a policy in `Program.cs` on this branch, so the branch works on its own when reviewed, over an Angular proxy file that every teammate would conflict on. | Not answered directly. Permission to edit the branch was given, and Claude went with its recommendation. |
| May `CLAUDE.md` be updated to match the new branch name? | "You can make changes to CLAUDE.md, this is local file and will not be pushed up." |
| Run the git commands (including the push), or leave them to Jarren? | "You can run the commands." |
| Merge the unmerged `chase/course-controller` branch to get real course titles? | **Still open** at the time of writing. See [Known limitations](#known-limitations). |

## Decisions Claude made, and why

| Decision | Reason |
|---|---|
| Put everything in a uniquely named folder, `roster-jarren/`. | Teammates are each adding a screen to the same project. A unique folder means no two people edit the same files. |
| Keep edits to the shared files (`app.module.ts`, `app-routing.module.ts`, `app.component.html`) as small as possible. | Those three files are where merge conflicts between teammates will happen. |
| Add CORS in `Program.cs` and not an Angular proxy. | Each branch is reviewed separately, so it has to run without waiting on a teammate. Six identical lines also merge more easily than a new config file. |
| Use the sidebar as the course picker, in place of a dropdown. | It matches the Canvas layout and every item in it does something. |
| Avoid `FormsModule` and `ngModel` for the search box and filter. | Reading the value from the DOM event needs no extra import in the shared `app.module.ts`. |
| Show `Course 11111111` style placeholder titles. | `GET /Course` always returns an empty list on this branch and there is no endpoint to create a course, so real titles are not available. |
| Show a dash for a grade of 0. | The API stores "not graded yet" as `0`. The screen cannot tell that apart from a real zero. |
| Add a seed script (`seed-roster-data.mjs`). This was not asked for. | Course instances and enrollments are held in memory by the API and vanish on every restart. Re-entering them by hand through Swagger each time was not practical. |
| Write the seed script for Node, not PowerShell. | PowerShell's execution policy had already blocked scripts on this machine. |
| Copy the Canvas layout but not its name, logo or branding. | The goal was a familiar structure, not a copy of the product. |
| Not commit or push the feature work. | Jarren asked to review everything first. |

## Code overview

The view is made of four layers: the API lets the browser in, a models file describes the JSON, a service fetches
it, and a component joins it together and draws it. They are listed in the order the data flows.

### 1. CORS in the API: [Program.cs](StudentGradebookAPI/Program.cs)

The Angular page (`127.0.0.1:62423`) and the API (`localhost:5002`) are different origins. A browser refuses to let
a page read responses from another origin unless that server says it is allowed.

- [Line 20](StudentGradebookAPI/Program.cs#L20): `AddCors(... WithOrigins(...))` registers a named policy listing
  the Angular dev server as an allowed origin.
- [Line 59](StudentGradebookAPI/Program.cs#L59): `app.UseCors(...)` switches the policy on. It sits before
  `MapControllers` because middleware runs in order, and the header has to be added before the controller's
  response goes out.

### 2. Models: [gradebook-api.models.ts](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.models.ts)

These are the TypeScript version of the C# model classes. They contain no logic; they only tell the compiler which
properties exist.

- [Line 9](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.models.ts#L9):
  `enum Semester { Spring = 0, ... }` mirrors the C# enum, because the API sends the term as a number.
- [Lines 16–47](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.models.ts#L16-L47): one `interface`
  per JSON shape. The names are copied from real responses, including the inconsistent casing (`studentId` on
  Student, `studentID` on an enrollment). A typo is then a build error instead of a silent `undefined`.

### 3. Service: [gradebook-api.service.ts](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.service.ts)

This is the only file that knows the API's URLs. It plays the role the manager classes play in the API.

- [Line 16](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.service.ts#L16):
  `@Injectable({ providedIn: 'root' })` makes it a singleton Angular can hand to any component, like `AddSingleton`
  in `Program.cs`.
- [Line 20](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.service.ts#L20): the constructor asks for
  `HttpClient`. This is dependency injection, the same pattern as a controller receiving its manager.
- [Lines 22–42](StudentGradebookAngular/src/app/roster-jarren/gradebook-api.service.ts#L22-L42): one method per
  endpoint. `httpClient.get<Student[]>(url)` returns an `Observable<Student[]>`, which is a description of a
  request. Nothing is sent until something calls `.subscribe()` on it.

### 4. Component logic: [roster-jarren.component.ts](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts)

This holds the screen's state and does the join. The public fields are what the HTML reads; the methods are what
the HTML calls.

- **Loading the lookup data**
  ([line 104](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L104)): `forkJoin({...})`
  sends the students, courses and course-instances requests together and waits for all three. They are all needed
  because an enrollment contains only IDs.
- **Lookup tables**
  ([line 110](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L110)): the students array
  is turned into a `Map` keyed by `studentId`. This is like a C# `Dictionary<Guid, Student>`, so finding a student
  is one lookup instead of a search.
- **Picking a course**
  ([lines 77](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L77) and
  [87](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L87)): each click pushes the course
  instance ID into a `Subject` (a stream that values can be pushed into). `switchMap` turns each ID into an
  enrollments request and cancels the previous one if it is still running. Without it, a slow response for course A
  could land after course B was clicked and show the wrong students.
- **The join**
  ([line 223](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L223)):
  `studentsById.get(enrollment.studentID)` turns the ID into a student. `buildRosterRow` then produces a
  `RosterRow` with the display name, initials and a sortable "last, first" name.
- **Sorting and totals**
  ([line 197](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L197)): `showRoster` sorts
  rows by last name and computes the graded count and class average.
- **Search and filter**
  ([line 246](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L246)):
  `applyRosterFilters` rebuilds `visibleRosterRows` from `rosterRows`. The full list is kept separately, so clearing
  the search needs no new request.
- **Sidebar**
  ([line 260](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L260)): `buildCourseList`
  sorts instances newest-first and groups them by term. `Semester[courseInstance.courseTerm]` on
  [line 274](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L274) converts the number `2`
  back into the text `"Fall"`.
- **Student panel**
  ([line 155](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L155)):
  `openStudentDetails` calls the second endpoint (enrollments by student). The check on
  [line 164](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L164) throws the answer away
  if a different student has been clicked in the meantime.
- **Error handling**
  ([line 194](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.ts#L194)):
  `catchError(() => of(null))` converts a failed request into `null`. An error would otherwise end the click stream
  permanently, and the "Try again" button would do nothing.

### 5. Template: [roster-jarren.component.html](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html)

The HTML reads the component's fields and redraws when they change. There are four pieces of syntax to recognise:

- `@if (pageLoadState === 'loading') { ... }`
  ([lines 3–15](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html#L3-L15)) shows a block
  only in that state. This is how the loading, error and ready views swap.
- `@for (rosterRow of visibleRosterRows; track ...)`
  ([line 125](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html#L125)) repeats a table row
  per item. `track` gives Angular a unique key so it can reuse rows instead of rebuilding the table. `@empty`
  ([line 148](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html#L148)) is what shows when
  the list has nothing in it.
- `(click)="selectCourse(courseEntry)"`
  ([line 28](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html#L28)): round brackets mean
  "when this event happens, call this method".
- `[class.course-nav__item--active]="..."`
  ([line 26](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html#L26)): square brackets mean
  "set this from a component value". Here it adds the highlight class when the condition is true.

Two smaller things:

- `{{ grade | number: '1.0-2' }}` formats a number to at most two decimals.
- The search box on
  [line 100](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.html#L100) uses `#searchInput`
  to name the element so its value can be passed to the method.

### 6. Wiring it into the app

Three small edits make Angular aware of the new screen:

- [app.module.ts](StudentGradebookAngular/src/app/app.module.ts#L12): `RosterJarrenComponent` is added to
  `declarations`, which this NgModule-style project requires before a component can be used.
  `provideHttpClient()` on [line 18](StudentGradebookAngular/src/app/app.module.ts#L18) makes `HttpClient`
  available to inject.
- [app-routing.module.ts](StudentGradebookAngular/src/app/app-routing.module.ts#L6):
  `{ path: 'roster-jarren', component: RosterJarrenComponent }` maps the URL to the component.
- [app.component.html](StudentGradebookAngular/src/app/app.component.html#L4-L7): `routerLink` is a link that
  changes the URL without reloading the page. `<router-outlet />` is the spot where the router puts whichever
  component matches the URL.

### Supporting files

- [roster-jarren.component.css](StudentGradebookAngular/src/app/roster-jarren/roster-jarren.component.css): the
  screen's styles. Angular scopes them to this component, so the class names cannot clash with another screen.
- [app.component.css](StudentGradebookAngular/src/app/app.component.css) and
  [styles.css](StudentGradeBookAngular/src/styles.css): the nav bar styles and a `body` margin reset.
- [app.component.spec.ts](StudentGradebookAngular/src/app/app.component.spec.ts): one assertion updated, because it
  checked for the placeholder page's heading.
- [seed-roster-data.mjs](StudentGradeBookAngular/seed-roster-data.mjs): test data. Not part of the app.

## How it was verified

Claude ran the API and the Angular dev server, seeded the data, and drove a headless Edge browser through the
screen. Results:

- The default roster shows 5 students, sorted by last name.
- Searching "hop" leaves only Grace Hopper. The "Not graded" filter leaves only the one ungraded student.
- Clicking a name opens the side panel with that student's enrollments. Escape closes it.
- A course instance with no enrollments shows "No students are enrolled in this course yet."
- At a 400px phone width the page does not scroll sideways.
- The API returns the CORS header for the Angular origin and not for an unrelated origin.
- `ng build` compiles with no errors.

Not done: `ng test` was not run.

## Known limitations

- **Course titles are placeholders.** `GET /Course` returns an empty list on this branch and there is no way to
  create a course through the API. The unmerged `chase/course-controller` branch adds that. Whether to merge it
  into this branch is an open decision.
- **Test data does not survive an API restart.** Only students are saved to disk. Run
  `node seed-roster-data.mjs` from the Angular folder after each restart.
- **A real grade of 0 displays as a dash**, for the reason given in the decisions table.
- **Two Angular folders differ only by letter case** in git (`StudentGradeBookAngular` and
  `StudentGradebookAngular`). This was already the case on `main`. The links in this document use the path each
  file is tracked under.

## Running it

1. Start the API: in `StudentGradebookAPI/`, run `dotnet run --launch-profile http` (or use the **http** profile in
   Visual Studio).
2. Seed the data: in `StudentGradeBookAngular/`, run `node seed-roster-data.mjs`.
3. Start Angular: in `StudentGradeBookAngular/`, run `npm install` once, then `npm start`.
4. Open `http://127.0.0.1:62423/roster-jarren`.
