const DAY_MS = 1000 * 60 * 60 * 24;

export function getCycleCountPassed(
  createdAt: string | Date,
  cycleUnit: string,
  now: Date = new Date()
): number {
  const created = createdAt instanceof Date ? createdAt : new Date(createdAt);

  if (Number.isNaN(created.getTime())) {
    return 0;
  }

  const diffMs = Math.max(0, now.getTime() - created.getTime());
  const daysPassed = Math.max(1, Math.ceil(diffMs / DAY_MS));

  switch (cycleUnit.toLowerCase()) {
    case 'day':
    case 'daily':
      return daysPassed;
    case 'week':
    case 'weekly':
      return Math.ceil(daysPassed / 7);
    case 'month':
    case 'monthly': {
      const daysInMonth = new Date(
        created.getFullYear(),
        created.getMonth() + 1,
        0
      ).getDate();
      return Math.ceil(daysPassed / daysInMonth);
    }
    case 'year':
    case 'yearly': {
      const startOfYear = new Date(created.getFullYear(), 0, 1);
      const endOfYear = new Date(created.getFullYear() + 1, 0, 1);
      const daysInYear = Math.floor(
        (endOfYear.getTime() - startOfYear.getTime()) / DAY_MS
      );
      return Math.ceil(daysPassed / daysInYear);
    }
    default:
      return 1;
  }
}
