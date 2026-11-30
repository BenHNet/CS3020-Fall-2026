# CS3020-Fall-2026

```mermaid
classDiagram
    %% Example showing the use of cardinalities

    %% Defining the classes
    class Student {
        +GuiD StudentID
        +String FirstName
        +String LastName
    }
    class Course {
        +GuiD CourseID
        +String Title
        +String Description
    }
    class CourseInstance {
        +GuiD CourseInstanceID
        +GuiD CourseID
        +Enum (Spring, Summer, Fall) Semester
        +Int Year
    }
    class StudentCourseInstance {
        +GuiD StudentCourseInstanceID
        +GuiD StudentID
        +GuiD CourseInstanceID
        +float? Grade
    }

    %% Defining the relationships with cardinalities
    Student "1" --> "0..*" StudentCourseInstance : Enrolls in
    Course "1" --> "0..*" CourseInstance : Is scheduled for
    CourseInstance "1" --> "0..*" StudentCourseInstance : Enrolls students
```

## Clear and populate sample gradebook data

Stop the API before changing its data files. Run these from the repository root in PowerShell:

```powershell
.\Clear-GradebookData.ps1
.\Populate-GradebookData.ps1
```

The clear script asks for confirmation, backs up the current JSON files under `StudentGradebookAPI\GradebookData\Backups`, then empties them. The populate script loads a sample dataset with 20 students and refuses to overwrite non-empty files; clear first. Use `-WhatIf` with either script to preview. Restart the API after changing the data so it reloads the files.

To do both steps in one command, run ` .\Reset-GradebookData.ps1 `; it also backs up existing data before repopulating.
