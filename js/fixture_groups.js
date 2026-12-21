// Fixtures of a day, listed section by section: shared by the Leave & fixtures page and its PDF.
import { SCHOOL_SECTIONS } from './defs.js';

/**
 * The fixtures section by section (Early Childhood, Primary, Middle, Secondary, then classes with no
 * section), each in the order given (period order from the server): [{ label, fixtures }]. Empty sections
 * are left out.
 */
export function fixturesBySection(fixtures) {
  const order = [...SCHOOL_SECTIONS, [null, 'No school section']];
  return order
    .map(([key, label]) => ({ label, fixtures: fixtures.filter((f) => (f.school_section || null) === key) }))
    .filter((g) => g.fixtures.length);
}

/** Who changed a fixture by hand, for its note (null when the system chose the substitute). */
export const changedBy = (f) => (f.assigned_by === 'admin' ? `changed by ${f.changed_by_name || 'admin'}` : null);
