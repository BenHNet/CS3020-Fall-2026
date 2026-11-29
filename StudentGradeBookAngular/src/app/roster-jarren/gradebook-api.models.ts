// TypeScript shapes for the JSON the Student Gradebook API sends.
//
// These play the same role as the C# model classes in StudentGradebookLibrary/Models: they tell the
// compiler which properties exist, so a typo like `studentID` on a Student is caught at build time.
// The property names are copied exactly from real API responses. Note the casing is NOT consistent:
// Student uses `studentId`, everything else uses `...ID`.

/** Matches the C# `Semester` enum. The API sends the number, not the name. */
export enum Semester {
  Spring = 0,
  Summer = 1,
  Fall = 2,
}

/** GET /Student */
export interface Student {
  studentId: string;
  firstName: string;
  lastName: string;
}

/** GET /Course */
export interface Course {
  courseID: string;
  title: string;
  description: string;
}

/** GET /CourseInstance — one offering of a course in a specific term and year. */
export interface CourseInstance {
  courseInstanceID: string;
  courseID: string;
  courseTerm: Semester;
  courseYear: number;
}

/**
 * GET /StudentCourseInstance/course/{courseInstanceID} and /StudentCourseInstance/student/{studentID}
 * One student's enrollment in one course instance. It only holds IDs, so names and course titles
 * have to be looked up from the other lists.
 */
export interface StudentCourseInstance {
  studentCourseInstanceID: string;
  studentID: string;
  courseInstanceID: string;
  /** The API uses 0 for "no grade yet"; it has no separate "ungraded" value. */
  grade: number;
}
