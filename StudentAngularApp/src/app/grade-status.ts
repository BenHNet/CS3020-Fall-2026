export const PASSING_GRADE = 60;

export type GradeStatus = 'passing' | 'failing' | 'ungraded';

export type GradeStatusSeverity = 'success' | 'danger' | 'warn';

export const GRADE_STATUS_LABELS: Readonly<Record<GradeStatus, string>> = {
  passing: 'Passing',
  failing: 'Failing',
  ungraded: 'Ungraded',
};

export const GRADE_STATUS_SEVERITIES: Readonly<Record<GradeStatus, GradeStatusSeverity>> = {
  passing: 'success',
  failing: 'danger',
  ungraded: 'warn',
};

export function gradeStatus(grade: number | null): GradeStatus {
  if (grade === null) {
    return 'ungraded';
  }

  return grade >= PASSING_GRADE ? 'passing' : 'failing';
}

export function countByStatus(grades: readonly (number | null)[]): Record<GradeStatus, number> {
  return grades.reduce<Record<GradeStatus, number>>(
    (counts, grade) => {
      counts[gradeStatus(grade)] += 1;
      return counts;
    },
    { passing: 0, failing: 0, ungraded: 0 }
  );
}
