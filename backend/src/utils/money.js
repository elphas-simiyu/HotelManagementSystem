// Money helpers that avoid floating point drift. DECIMAL columns come back as strings.
const toMinor = (v) => Math.round(Number(v) * 100);
const fromMinor = (m) => (m / 100).toFixed(2);
const multiply = (unit, qty) => fromMinor(toMinor(unit) * qty);
const sum = (values) => fromMinor(values.reduce((a, v) => a + toMinor(v), 0));
module.exports = { toMinor, fromMinor, multiply, sum };
