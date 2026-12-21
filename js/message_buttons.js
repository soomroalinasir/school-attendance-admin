// The SMS / WhatsApp buttons of the "Tell parents" and "Tell teachers" lists, and "Add number" where a
// number is missing. SMS can only open on a phone; on a computer the button says so (WhatsApp works on both).
import { h, icon } from './dom.js';
import { promptBox, toast } from './ui.js';
import { db, reload, router } from './data.js';
import { PHONE } from './defs.js';
import { describeDbError } from './validation.js';
import { isMobile, normalizePhone, smsHref, whatsappHref } from './parents.js';

export const SMS_ON_PHONE = 'SMS opens on a phone: open the admin panel on your phone to send it. On this computer, use WhatsApp.';

/** SMS and WhatsApp to [phone] with [text]; [who] names the person for screen readers. */
export function messageButtons(phone, text, who) {
  const sms = isMobile()
    ? h('a', { class: 'msg', href: smsHref(phone, text), 'aria-label': `SMS to ${who}` }, icon('message', 14), 'SMS')
    : h('button', { class: 'msg', title: SMS_ON_PHONE, 'aria-label': `SMS to ${who}`, onclick: () => toast(SMS_ON_PHONE, 'err') },
      icon('message', 14), 'SMS');
  return [sms, h('a', { class: 'msg wa', href: whatsappHref(phone, text), target: '_blank', rel: 'noopener', 'aria-label': `WhatsApp to ${who}` },
    icon('message', 14), 'WhatsApp')];
}

/** Asks for a missing number and saves it: students.parent_phone or teachers.phone. */
export function addNumberButton({ table, id, who }) {
  const column = table === 'students' ? 'parent_phone' : 'phone';
  return h('button', { class: 'link', 'aria-label': `Add number for ${who}`, onclick: async () => {
    const value = await promptBox({ title: 'Add cell number', label: `Cell no. for ${who}, e.g. 0300 1234567`, type: 'tel' });
    if (value == null || !value.trim()) return;
    if (!PHONE.test(value.trim())) {
      toast('That does not look like a phone number. Use digits, e.g. 0300 1234567.', 'err');
      return;
    }
    const { error } = await db().from(table).update({ [column]: normalizePhone(value) }).eq('id', id);
    if (error) {
      toast(describeDbError(error, table), 'err');
      return;
    }
    if (table === 'teachers') await reload('teachers');
    toast('Number saved.');
    router.render();
  } }, 'Add number');
}
