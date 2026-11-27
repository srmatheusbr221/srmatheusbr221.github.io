const ALLOWED = /^[\d.\-\s]+$/;

function digitsOf(value) {
  return String(value ?? '').replace(/\D/g, '');
}

// weights go from (len + 1) down to 2
function checkDigit(nums, len) {
  let sum = 0;
  for (let i = 0; i < len; i++) sum += nums[i] * (len + 1 - i);
  const r = (sum * 10) % 11;
  return r === 10 ? 0 : r;
}

/** Returns the two check digits (as a string) for a 9 digit base. */
export function cpfCheckDigits(base) {
  const b = String(base);
  if (!/^\d{9}$/.test(b)) throw new TypeError('CPF base must have 9 digits');
  const nums = [...b].map(Number);
  const d1 = checkDigit(nums, 9);
  const d2 = checkDigit([...nums, d1], 10);
  return `${d1}${d2}`;
}

export function isValidCpf(value) {
  if (typeof value !== 'string' || !ALLOWED.test(value)) return false;
  const d = digitsOf(value);
  if (d.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(d)) return false;
  return cpfCheckDigits(d.slice(0, 9)) === d.slice(9);
}

/** 529.982.247-25 */
export function formatCpf(value) {
  const d = digitsOf(value);
  if (d.length !== 11) throw new TypeError('A CPF needs 11 digits, got ' + d.length);
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

/**
 * Makes a valid CPF for tests and fixtures. It is NOT a real person.
 * @param {{ formatted?: boolean, random?: () => number }} [opts]
 */
export function generateCpf({ formatted = false, random = Math.random } = {}) {
  let base;
  do {
    base = '';
    for (let i = 0; i < 9; i++) base += Math.floor(random() * 10);
  } while (/^(\d)\1+$/.test(base));
  const cpf = base + cpfCheckDigits(base);
  return formatted ? formatCpf(cpf) : cpf;
}
