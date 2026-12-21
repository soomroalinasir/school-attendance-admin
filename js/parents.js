// Parents' numbers and the "absent today" message, sent with one tap from the admin's own phone or
// computer (SMS or WhatsApp). The same rules are in the teacher app (app/lib/services/parent_contact.dart).

/** The number as stored: without spaces and dashes. */
export const normalizePhone = (s) => String(s).trim().replace(/[\s-]/g, '');

/** For WhatsApp: the international number without "+", e.g. 0300 1234567 → 923001234567 (Pakistan). */
export function whatsappNumber(phone) {
  const d = normalizePhone(phone);
  if (d.startsWith('+')) return d.slice(1);
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('0')) return '92' + d.slice(1);
  if (/^3\d{9}$/.test(d)) return '92' + d; // typed without the 0
  return d;
}

/** A phone or tablet (it can send SMS), not a computer. */
export const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(globalThis.navigator ? navigator.userAgent : '');

export const smsHref = (phone, text) => `sms:${normalizePhone(phone)}?body=${encodeURIComponent(text)}`;
export const whatsappHref = (phone, text) => `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(text)}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 2026-12-21 → 21 Dec 2026 */
export function shortDate(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** The message to a parent, in English and Urdu. */
export function absenceMessage({ school, student, classLabel, date, gender }) {
  const d = shortDate(date);
  const was = gender === 'female' ? 'تھی' : 'تھا';
  return `${school}: ${student} (${classLabel}) was absent from school on ${d}.\n` +
    `${school}: ${student} (${classLabel}) ${d} کو اسکول سے غیر حاضر ${was}۔`;
}

/** "Ali Raza S/O Ghulam Hussain" → "Ghulam Hussain" (D/O for girls); null when the name has none. */
export function fatherOf(fullName) {
  const m = /\s[sd]\/o\s+(.*)$/i.exec(fullName || '');
  return (m && m[1].trim()) || null;
}
