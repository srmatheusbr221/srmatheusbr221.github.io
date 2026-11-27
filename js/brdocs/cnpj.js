// CNPJ with support for the new alphanumeric format.
//
// From July 2026 the Receita Federal starts issuing CNPJs whose first 12
// characters can be letters or digits. The last two characters (check digits)
// stay numeric. The algorithm is the same modulo-11 as before, except each
// character is worth `charCode - 48` instead of its digit value, so "0" is 0,
// "9" is 9, "A" is 17 and "Z" is 42. Plain numeric CNPJs keep working because
// for digits charCode - 48 is the digit itself.

const WEIGHTS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const WEIGHTS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

const SEPARATORS = /[.\-/\s]/g;
const SHAPE = /^[0-9A-Z]{12}[0-9]{2}$/;

/** Uppercases and drops the usual punctuation. Does not validate anything. */
export function cleanCnpj(value) {
  return String(value ?? '').toUpperCase().replace(SEPARATORS, '');
}

function checkDigit(chars, weights) {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += (chars.charCodeAt(i) - 48) * weights[i];
  }
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

/** Returns the two check digits (as a string) for a 12 character base. */
export function cnpjCheckDigits(base) {
  const b = String(base).toUpperCase();
  if (!/^[0-9A-Z]{12}$/.test(b)) {
    throw new TypeError('CNPJ base must have 12 characters (0-9, A-Z)');
  }
  const d1 = checkDigit(b, WEIGHTS_1);
  const d2 = checkDigit(b + d1, WEIGHTS_2);
  return `${d1}${d2}`;
}

export function isValidCnpj(value) {
  if (typeof value !== 'string') return false;
  // anything other than letters, digits and the usual punctuation is a no
  if (!/^[0-9A-Za-z.\-/\s]+$/.test(value)) return false;

  const c = cleanCnpj(value);
  if (!SHAPE.test(c)) return false;
  // 00000000000000, 11111111111111... pass the maths but are not real
  if (/^(.)\1{13}$/.test(c)) return false;

  return cnpjCheckDigits(c.slice(0, 12)) === c.slice(12);
}

/** 12.ABC.345/01DE-35 */
export function formatCnpj(value) {
  const c = cleanCnpj(value);
  if (!SHAPE.test(c)) throw new TypeError('Not a CNPJ-shaped value: ' + value);
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
}

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Makes a valid CNPJ for tests and fixtures. It is NOT a real company.
 * @param {{ alphanumeric?: boolean, formatted?: boolean, random?: () => number }} [opts]
 */
export function generateCnpj({ alphanumeric = true, formatted = false, random = Math.random } = {}) {
  const pool = alphanumeric ? ALPHABET : '0123456789';
  let base;
  do {
    base = '';
    // the last 4 of the base are the branch ("0001"), keep that look
    for (let i = 0; i < 8; i++) base += pool[Math.floor(random() * pool.length)];
    base += '0001';
  } while (/^(.)\1+$/.test(base));
  const cnpj = base + cnpjCheckDigits(base);
  return formatted ? formatCnpj(cnpj) : cnpj;
}
