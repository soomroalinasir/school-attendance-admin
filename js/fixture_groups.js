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

/**
 * One message per substitute teacher for the day: every fixture they cover, in period order, and who
 * assigned it. [{ teacher_id, name, fixtures, text }], by name.
 */
export function teacherMessages(day, school, date) {
  const by = new Map();
  for (const f of day.fixtures) {
    if (!f.substitute_teacher_id) continue;
    if (!by.has(f.substitute_teacher_id)) by.set(f.substitute_teacher_id, { teacher_id: f.substitute_teacher_id, name: f.substitute, fixtures: [] });
    by.get(f.substitute_teacher_id).fixtures.push(f);
  }
  return [...by.values()].sort((a, b) => a.name.localeCompare(b.name)).map((t) => {
    const lines = t.fixtures.sort((a, b) => a.period_no - b.period_no).map((f) =>
      `P${f.period_no} (${String(f.start_time).slice(0, 5)}) ${f.class_name} ${f.section_name}, ${f.subject_name}, for ${f.absent_teacher}` +
      (f.assigned_by === 'admin' ? `, assigned by ${f.changed_by_name || 'the admin'}` : ''));
    const n = t.fixtures.length;
    return { ...t, text: `${school}: ${n === 1 ? 'Fixture' : `${n} fixtures`} for you on ${date}:\n${lines.join('\n')}\nPlease take attendance in the app.` };
  });
}
