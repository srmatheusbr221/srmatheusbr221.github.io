// A CEP is 8 digits, usually written 01310-100. There's no check digit, so
// "valid" here only means "has the right shape". To know if it really exists
// you need a lookup service (ViaCEP, BrasilAPI...), which is out of scope.

export function isValidCep(value) {
  if (typeof value !== 'string' || !/^\d{5}-?\d{3}$/.test(value.trim())) return false;
  return value.replace(/\D/g, '') !== '00000000';
}

export function formatCep(value) {
  const d = String(value ?? '').replace(/\D/g, '');
  if (d.length !== 8) throw new TypeError('A CEP needs 8 digits, got ' + d.length);
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}
