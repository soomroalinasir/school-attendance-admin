// Parent-teacher meeting: what teachers wrote in the app for each student (father's name, the parent's
// cell number, the parents' comments), class by class, downloadable as Excel with one sheet per class.
import { fill, h, icon, title } from '../dom.js';
import { prettyDate } from '../format.js';
import { toast } from '../ui.js';
import { db, errText, router, ui } from '../data.js';
import { downloadXlsx } from '../xlsx.js';
import { shortDate } from '../parents.js';

const HEAD = ['Roll no.', 'Student name', 'Father’s name', 'Cell no.', 'Comments'];
const classLabel = (c) => `${c.class_name} ${c.section_name}`;

/** Each teacher's comment, "comment (teacher)", one per line. */
export const commentsText = (s) => s.remarks.map((r) => `${r.comment} (${r.teacher})`).join('\n');

/** The Excel sheet of one class: a title, the column names, then every student. */
export function classSheet(c, date) {
  return {
    name: classLabel(c),
    widths: [9, 26, 26, 16, 70],
    styles: ['title', null, 'head'],
    rows: [
      [`${classLabel(c)}: parent-teacher meeting, ${shortDate(date)}`],
      [],
      HEAD,
      ...c.students.map((s) => [s.roll_no ?? '', s.student_name, s.father_name || '', s.parent_phone || '', commentsText(s)]),
    ],
  };
}

export const ptmFileName = (date, c = null) => `parent-meeting-${date}${c ? '-' + classLabel(c).replace(/[^\w-]+/g, '-') : ''}.xlsx`;

export async function ptmView(main) {
  const { data: d, error } = await db().rpc('admin_ptm_report', { p_date: ui.ptmDate || null });
  if (error) {
    fill(main, title('Parent-teacher meeting', 'users'), h('p', { class: 'err' }, errText(error)));
    return;
  }
  const download = (classes) => {
    downloadXlsx(ptmFileName(d.date, classes.length === 1 ? classes[0] : null), classes.map((c) => classSheet(c, d.date)));
    toast('Excel file downloaded.');
  };
  const dates = d.dates || [];
  const choose = h('select', { 'aria-label': 'Meeting', onchange: (e) => { ui.ptmDate = e.target.value; router.render(); } },
    dates.map((x) => h('option', { value: x.date, selected: x.date === d.date }, `${prettyDate(x.date)} (${x.remarks} remarks)`)));
  const written = (c) => c.students.filter((s) => s.remarks.length).length;

  fill(main,
    h('div', { class: 'toolbar' }, title('Parent-teacher meeting', 'users'),
      dates.length > 0 && choose,
      d.classes.length > 0 && h('button', { class: 'primary', onclick: () => download(d.classes) }, icon('download', 16), 'Download Excel (all classes)')),
    h('p', { class: 'help' },
      'At the meeting, teachers open More → Parent-teacher meeting in the app and write, for each student, the father’s name, ',
      'the parent’s cell no. and what the parents said. It is saved as they type and arrives here. ',
      'The Excel file has one sheet per class. A cell no. written there is also used for the “absent today” messages on the Daily report.'),
    !d.date
      ? h('p', { class: 'muted' }, 'No parent-teacher meeting has been written yet.')
      : h('div', { class: 'scroll' }, h('table', { class: 'ptm' },
        h('thead', {}, h('tr', {}, HEAD.map((x) => h('th', {}, x)))),
        d.classes.map((c) => h('tbody', { class: 'section-group' },
          h('tr', { class: 'section-head' }, h('td', { colspan: 5 },
            `${classLabel(c)}: ${written(c)} of ${c.students.length} students`,
            h('button', { class: 'link', style: 'margin-left:12px', 'aria-label': `Download Excel for ${classLabel(c)}`,
              onclick: () => download([c]) }, icon('download', 14), 'Excel'))),
          c.students.map((s) => h('tr', {},
            h('td', {}, s.roll_no ?? '—'), h('td', {}, s.student_name), h('td', {}, s.father_name || '—'),
            h('td', {}, s.parent_phone || '—'),
            h('td', { class: 'names' }, s.remarks.length
              ? s.remarks.map((r) => h('div', {}, r.comment, ' ', h('span', { class: 'muted' }, `(${r.teacher})`)))
              : h('span', { class: 'muted' }, '—')))))))));
}
