/** Contributions store the school year's starting year, preserving existing payment records. */
export function schoolYearStart(date = new Date()): number {
  return date.getFullYear() - (date.getMonth() < 8 ? 1 : 0);
}

export function schoolYearLabel(startYear: number): string {
  return `${startYear}–${startYear + 1}`;
}

export function contributionSchoolYears(date = new Date()): number[] {
  const start = schoolYearStart(date);
  return [start - 2, start - 1, start, start + 1];
}