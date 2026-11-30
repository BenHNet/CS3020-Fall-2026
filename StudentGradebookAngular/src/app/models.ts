// TypeScript shapes for the JSON the StudentGradebookAPI returns.
// The property names match the API's JSON exactly (including the mixed Id / ID casing).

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

export interface CourseInstance {
  courseInstanceID: string;
  courseID: string;
  // The API sends the Semester enum as a number: 0 = Spring, 1 = Summer, 2 = Fall
  courseTerm: number;
  courseYear: number;
}

// One student's enrollment in one course instance, along with their grade
export interface StudentCourseInstance {
  studentCourseInstanceID: string;
  studentID: string;
  courseInstanceID: string;
  grade: number;
}
