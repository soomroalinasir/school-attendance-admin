// Holidays: add a whole vacation (every day from the first to the last day) in one go.
import { h, icon } from '../dom.js';
import { modal, toast } from '../ui.js';
import { db, errText, reload, router } from '../data.js';

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/** The dialog; resolves with the number of days added, or null when cancelled. */
export function vacationDialog() {
  return modal((close) => {
    const from = h('input', { type: 'date', name: 'from', 'aria-label': 'First day' });
    const to = h('input', { type: 'date', name: 'to', 'aria-label': 'Last day' });
    const text = h('input', { type: 'text', name: 'description', maxlength: 200, placeholder: 'e.g. Winter vacation', style: 'width:100%' });
    const msg = h('p', { class: 'err', role: 'alert' });
    const save = async () => {
      if (!from.value || !to.value) {
        msg.textContent = 'Choose the first and the last day.';
        return;
      }
      if (to.value < from.value) {
        msg.textContent = 'The last day is before the first day.';
        return;
      }
      const { data, error } = await db().rpc('admin_add_holidays', { p_from: from.value, p_to: to.value, p_description: text.value.trim() });
      if (error) {
        msg.textContent = errText(error);
        return;
      }
      close(data);
    };
    return [
      h('h3', {}, icon('sun', 20), 'Add a vacation'),
      h('p', { class: 'muted', style: 'margin:0' }, 'Every day from the first to the last day becomes a school holiday. Days already listed are kept as they are.'),
      h('label', { class: 'f' }, 'First day'), from,
      h('label', { class: 'f' }, 'Last day'), to,
      h('label', { class: 'f' }, 'Description'), text,
      msg,
      h('div', { class: 'dlg-actions' },
        h('button', { onclick: () => close(null) }, 'Cancel'),
        h('button', { class: 'primary', onclick: save }, icon('check', 16), 'Add vacation')),
    ];
  });
}

/** The toolbar button on the Holidays page. */
export function vacationButton() {
  return h('button', { onclick: async () => {
    const n = await vacationDialog();
    if (n == null) return;
    await reload('holidays');
    toast(n ? `${plural(n, 'day')} added as holidays.` : 'Those days were already holidays.');
    router.render();
  } }, icon('sun', 16), 'Add vacation (from – to)');
}
