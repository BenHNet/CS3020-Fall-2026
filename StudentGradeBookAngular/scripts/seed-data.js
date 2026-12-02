// Seeds the running StudentGradebookAPI with demo students, course sections, enrollments and grades.
//
//   npm run seed
//
// Run it after starting the API. Course sections and enrollments live in the API's memory,
// so they disappear on every API restart; run this again each time.
// Uses the same API address as proxy.conf.js (GRADEBOOK_API, default https://localhost:7072).

// The ASP.NET dev certificate is self-signed and Node doesn't trust it. Only ever talks to localhost.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const base = (process.env.GRADEBOOK_API || 'https://localhost:7072').replace(/\/$/, '');

const STUDENTS = [
  ['Ada', 'Lovelace'], ['Alan', 'Turing'], ['Grace', 'Hopper'],
  ['Katherine', 'Johnson'], ['Linus', 'Torvalds'], ['Margaret', 'Hamilton'],
];

// courseTerm: 0 = Spring, 1 = Summer, 2 = Fall.
// The API can't create Courses yet, so these CourseIDs are placeholders.
const SECTIONS = [
  { courseID: '11111111-1111-1111-1111-111111111111', courseTerm: 2, courseYear: 2026 },
  { courseID: '22222222-2222-2222-2222-222222222222', courseTerm: 2, courseYear: 2026 },
  { courseID: '33333333-3333-3333-3333-333333333333', courseTerm: 0, courseYear: 2027 },
];

async function api(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${method} ${path} -> ${res.status} ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

async function main() {
  // Students are saved to disk by the API, so reuse existing ones instead of creating duplicates.
  const students = await api('GET', '/Student');
  for (const [firstName, lastName] of STUDENTS) {
    if (!students.some(s => s.firstName === firstName && s.lastName === lastName)) {
      students.push(await api('POST', '/Student', { firstName, lastName }));
    }
  }

  // Skip seeding if sections already exist (e.g. seed was already run since the API started).
  const existing = await api('GET', '/CourseInstance');
  if (existing.length > 0) {
    console.log(`API already has ${existing.length} course section(s); skipping sections/enrollments.`);
    console.log('Restart the API to clear them, then run "npm run seed" again.');
    return;
  }

  const sections = [];
  for (const section of SECTIONS) {
    sections.push(await api('POST', '/CourseInstance', section));
  }

  let i = 0;
  let enrolled = 0;
  for (const student of students) {
    for (const section of sections) {
      i++;
      if (i % 4 === 0) continue; // leave some gaps so rosters differ
      const ids = { studentID: student.studentId, courseInstanceID: section.courseInstanceID };
      await api('POST', '/StudentCourseInstance', ids);
      const grade = ((i * 37) % 45) + 55 + (i % 10) / 10; // deterministic 55.0 - 99.9
      await api('PUT', '/StudentCourseInstance', { ...ids, grade });
      enrolled++;
    }
  }

  console.log(`Seeded ${base}: ${students.length} students, ${sections.length} course sections, ${enrolled} enrollments.`);
}

main().catch(err => {
  if (err.cause?.code === 'ECONNREFUSED') {
    console.error(`Couldn't reach the API at ${base}. Start it first (dotnet run --launch-profile https).`);
  } else {
    console.error(err.message);
  }
  process.exit(1);
});
