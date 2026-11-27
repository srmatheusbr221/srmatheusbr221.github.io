import {
  isValidCpf, isValidCnpj, generateCpf, generateCnpj,
  formatCpf, formatCnpj, cpfCheckDigits, cnpjCheckDigits, cleanCnpj,
} from './brdocs/index.js';

const input = document.getElementById('doc');
const verdict = document.getElementById('verdict');

function show(state, text) {
  verdict.dataset.state = state;
  verdict.textContent = text;
}

function classify(raw) {
  const value = raw.trim();
  if (!value) return { state: 'idle', text: 'Type or paste a number. Letters are fine, since July 2026 a CNPJ can have them.' };

  if (!/^[0-9A-Za-z.\-/\s]+$/.test(value)) {
    return { state: 'invalid', text: 'Only letters, digits and . - / are allowed.' };
  }

  const digitsOnly = value.replace(/[.\-/\s]/g, '');
  const hasLetters = /[A-Za-z]/.test(digitsOnly);

  // CPF: 11 digits, never letters
  if (!hasLetters && digitsOnly.length === 11) {
    if (isValidCpf(value)) return { state: 'valid', text: `Valid CPF: ${formatCpf(value)}` };
    if (/^(\d)\1{10}$/.test(digitsOnly)) return { state: 'invalid', text: 'Not a valid CPF: repeated digits pass the maths but are never issued.' };
    const expected = cpfCheckDigits(digitsOnly.slice(0, 9));
    return { state: 'invalid', text: `Not a valid CPF: the check digits should be ${expected}, not ${digitsOnly.slice(9)}.` };
  }

  // CNPJ: 14 chars
  if (digitsOnly.length === 14) {
    const c = cleanCnpj(value);
    if (isValidCnpj(value)) {
      const kind = /[A-Z]/.test(c.slice(0, 12)) ? 'alphanumeric CNPJ' : 'CNPJ';
      return { state: 'valid', text: `Valid ${kind}: ${formatCnpj(value)}` };
    }
    if (/^(.)\1{13}$/.test(c)) return { state: 'invalid', text: 'Not a valid CNPJ: repeated characters pass the maths but are never issued.' };
    if (!/^[0-9]{2}$/.test(c.slice(12))) return { state: 'invalid', text: 'Not a valid CNPJ: the last two characters are check digits, so they must be numbers.' };
    const expected = cnpjCheckDigits(c.slice(0, 12));
    return { state: 'invalid', text: `Not a valid CNPJ: the check digits should be ${expected}, not ${c.slice(12)}.` };
  }

  const n = digitsOnly.length;
  return { state: 'invalid', text: `${n} character${n === 1 ? '' : 's'} so far. A CPF has 11 digits and a CNPJ has 14 characters.` };
}

function update() {
  const r = classify(input.value);
  show(r.state, r.text);
}

input.addEventListener('input', update);
document.getElementById('validator').addEventListener('submit', (e) => e.preventDefault());

const makers = {
  'cpf': () => generateCpf({ formatted: true }),
  'cnpj-alpha': () => generateCnpj({ formatted: true }),
  'cnpj-num': () => generateCnpj({ alphanumeric: false, formatted: true }),
};
document.querySelectorAll('[data-make]').forEach((btn) => {
  btn.addEventListener('click', () => {
    input.value = makers[btn.dataset.make]();
    update();
    input.focus();
  });
});

// click-to-copy for install commands
document.querySelectorAll('.cmd[data-copy]').forEach((el) => {
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.title = 'Click to copy';
  const original = el.textContent;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(el.dataset.copy);
      el.textContent = 'Copied';
    } catch {
      el.textContent = 'Select and copy manually';
    }
    setTimeout(() => { el.textContent = original; }, 1200);
  };
  el.addEventListener('click', copy);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); }
  });
});

// live repo info; if the API is unreachable or rate limited the static text stays
document.querySelectorAll('[data-repo]').forEach(async (li) => {
  const meta = li.querySelector('[data-meta]');
  try {
    const res = await fetch(`https://api.github.com/repos/srmatheusbr221/${li.dataset.repo}`);
    if (!res.ok) return;
    const repo = await res.json();
    const issues = repo.open_issues_count;
    const parts = [meta.textContent];
    parts.push(`${issues} open issue${issues === 1 ? '' : 's'}`);
    if (repo.stargazers_count > 0) parts.push(`${repo.stargazers_count} star${repo.stargazers_count === 1 ? '' : 's'}`);
    meta.textContent = parts.join(', ');
  } catch {
    /* keep the static text */
  }
});
