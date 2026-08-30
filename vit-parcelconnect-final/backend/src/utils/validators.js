// Small reusable input validators. Keeps controllers readable and ensures
// malformed input is rejected with a clean 400 before it ever reaches PostgreSQL
// (otherwise Postgres type-cast errors bubble up as unhandled 500s).

function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
}

function isPositiveInteger(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

module.exports = { isValidDateString, isPositiveInteger };
