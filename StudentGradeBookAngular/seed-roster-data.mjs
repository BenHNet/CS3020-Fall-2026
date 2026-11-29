// Seeds the Student Gradebook API with sample data for the class roster screen.
//
// Run it from the StudentGradeBookAngular folder while the API is running:
//     node seed-roster-data.mjs
//
// Why this exists: on this branch the API keeps course instances and enrollments in memory only,
// so they disappear every time the API restarts. Students are saved to GradebookData/students.json,
// so they survive. The script is safe to run more than once: it reuses anything that already exists.
//
// The API has no endpoint for creating courses yet (GET /Course always returns an empty list),
// so the course IDs below point at courses that do not exist. The roster screen handles that by
// showing a placeholder title.

const apiBaseUrl = 'http://localhost:5002';

// Semester enum values as the API sends them: Spring = 0, Summer = 1, Fall = 2.
const SEMESTER_SPRING = 0;
const SEMESTER_FALL = 2;

const sampleStudents = [
  { firstName: 'Ada', lastName: 'Lovelace' },
  { firstName: 'Alan', lastName: 'Turing' },
  { firstName: 'Grace', lastName: 'Hopper' },
  { firstName: 'Katherine', lastName: 'Johnson' },
  { firstName: 'Linus', lastName: 'Torvalds' },
  { firstName: 'Margaret', lastName: 'Hamilton' },
];

const sampleCourseInstances = [
  { courseID: '11111111-1111-1111-1111-111111111111', courseTerm: SEMESTER_FALL, courseYear: 2026 },
  { courseID: '22222222-2222-2222-2222-222222222222', courseTerm: SEMESTER_FALL, courseYear: 2026 },
  { courseID: '11111111-1111-1111-1111-111111111111', courseTerm: SEMESTER_SPRING, courseYear: 2026 },
];

// Which students go in which course instance, and their grade. Indexes refer to the arrays above.
// A null grade means "enrolled but not graded yet".
const sampleEnrollments = [
  { courseInstanceIndex: 0, studentIndex: 0, grade: 96.5 },
  { courseInstanceIndex: 0, studentIndex: 1, grade: 88 },
  { courseInstanceIndex: 0, studentIndex: 2, grade: 91.25 },
  { courseInstanceIndex: 0, studentIndex: 3, grade: 74 },
  { courseInstanceIndex: 0, studentIndex: 4, grade: null },
  { courseInstanceIndex: 1, studentIndex: 0, grade: 82 },
  { courseInstanceIndex: 1, studentIndex: 3, grade: 99 },
  { courseInstanceIndex: 1, studentIndex: 5, grade: 67.5 },
  // Course instance 2 is left empty on purpose so the "no students enrolled" state can be seen.
];

async function sendJson(httpMethod, path, requestBody) {
  const response = await fetch(apiBaseUrl + path, {
    method: httpMethod,
    headers: { 'Content-Type': 'application/json' },
    body: requestBody === undefined ? undefined : JSON.stringify(requestBody),
  });
  const responseText = await response.text();
  const responseBody = responseText.length > 0 && response.headers.get('content-type')?.includes('json')
    ? JSON.parse(responseText)
    : responseText;
  return { statusCode: response.status, responseBody };
}

function failIfUnexpected(result, allowedStatusCodes, description) {
  if (!allowedStatusCodes.includes(result.statusCode)) {
    throw new Error(`${description} failed with HTTP ${result.statusCode}: ${JSON.stringify(result.responseBody)}`);
  }
}

async function seedStudents() {
  const existingStudentsResult = await sendJson('GET', '/Student');
  failIfUnexpected(existingStudentsResult, [200], 'Loading students');
  const students = [];

  for (const sampleStudent of sampleStudents) {
    const existingStudent = existingStudentsResult.responseBody.find(
      (student) => student.firstName === sampleStudent.firstName && student.lastName === sampleStudent.lastName);

    if (existingStudent !== undefined) {
      students.push(existingStudent);
      continue;
    }

    const createResult = await sendJson('POST', '/Student', sampleStudent);
    failIfUnexpected(createResult, [201], `Creating student ${sampleStudent.firstName} ${sampleStudent.lastName}`);
    students.push(createResult.responseBody);
  }

  return students;
}

async function seedCourseInstances() {
  const existingInstancesResult = await sendJson('GET', '/CourseInstance');
  failIfUnexpected(existingInstancesResult, [200], 'Loading course instances');
  const courseInstances = [];

  for (const sampleCourseInstance of sampleCourseInstances) {
    const existingInstance = existingInstancesResult.responseBody.find(
      (courseInstance) => courseInstance.courseID === sampleCourseInstance.courseID
        && courseInstance.courseTerm === sampleCourseInstance.courseTerm
        && courseInstance.courseYear === sampleCourseInstance.courseYear);

    if (existingInstance !== undefined) {
      courseInstances.push(existingInstance);
      continue;
    }

    const createResult = await sendJson('POST', '/CourseInstance', sampleCourseInstance);
    failIfUnexpected(createResult, [201], 'Creating a course instance');
    courseInstances.push(createResult.responseBody);
  }

  return courseInstances;
}

async function seedEnrollments(students, courseInstances) {
  for (const sampleEnrollment of sampleEnrollments) {
    const enrollmentKey = {
      studentID: students[sampleEnrollment.studentIndex].studentId,
      courseInstanceID: courseInstances[sampleEnrollment.courseInstanceIndex].courseInstanceID,
    };

    // 409 Conflict means the student is already enrolled, which is fine on a second run.
    const enrollResult = await sendJson('POST', '/StudentCourseInstance', enrollmentKey);
    failIfUnexpected(enrollResult, [201, 409], 'Enrolling a student');

    if (sampleEnrollment.grade !== null) {
      const gradeResult = await sendJson('PUT', '/StudentCourseInstance', { ...enrollmentKey, grade: sampleEnrollment.grade });
      failIfUnexpected(gradeResult, [204], 'Setting a grade');
    }
  }
}

try {
  const students = await seedStudents();
  const courseInstances = await seedCourseInstances();
  await seedEnrollments(students, courseInstances);
  console.log(`Seeded ${students.length} students, ${courseInstances.length} course instances, `
    + `${sampleEnrollments.length} enrollments.`);
} catch (error) {
  console.error('Seeding failed. Is the API running at ' + apiBaseUrl + '?');
  console.error(error.message);
  process.exitCode = 1;
}
