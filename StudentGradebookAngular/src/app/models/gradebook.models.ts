// TypeScript shapes for the StudentGradebookAPI JSON (ASP.NET serializes to camelCase).

export interface Student {
  studentId: string;
  firstName: string;
  lastName: string;
}

export interface Course {
  courseID: string;
  title: string;
  description: string;
}

// Mirrors the C# Semester enum. The API sends it as a number (0, 1, 2).
export enum Semester {
  Spring = 0,
  Summer = 1,
  Fall = 2,
}

export interface CourseInstance {
  courseInstanceID: string;
  courseID: string;
  courseTerm: Semester;
  courseYear: number;
}

export interface StudentCourseInstance {
  studentCourseInstanceID: string;
  studentID: string;
  courseInstanceID: string;
  grade: number;
}

export interface SetGradeRequest {
  studentID: string;
  courseInstanceID: string;
  grade: number;
}
