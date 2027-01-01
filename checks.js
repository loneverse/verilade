// The checking rules. No page code in here, so the same rules can be tested on their own.
const Checks = (() => {
  const DOCS = {
    invoice: 'commercial invoice',
    packing: 'packing list',
    lading: 'bill of lading',
  };

  const FIELDS = [
    { key: 'consignee', label: 'Consignee', type: 'text',
      why: 'The name should match the importer\u2019s records. A difference can hold up the release.' },
    { key: 'goods', label: 'Goods', type: 'text',
      why: 'Different descriptions can make customs ask whether these are the same goods.' },
    { key: 'hs', label: 'HS code', type: 'code',
      why: 'This code decides the duty. If it\u2019s in doubt, customs can stop to confirm it first.' },
    { key: 'cartons', label: 'Cartons', type: 'number',
      why: 'A count that doesn\u2019t agree can lead to a query or a physical inspection.' },
    { key: 'weight', label: 'Gross weight (kg)', type: 'number',
      why: 'Weight is easy to compare, so a difference is quickly noticed and questioned.' },
    { key: 'origin', label: 'Country of origin', type: 'text',
      why: 'Origin can change the duty that\u2019s due, so it needs to agree everywhere.' },
    { key: 'container', label: 'Container number', type: 'code',
      why: 'One wrong character can point to somebody else\u2019s container.' },
  ];

  // Who has to put each document right.
  const ISSUERS = { invoice: 'the supplier', packing: 'the warehouse', lading: 'the shipping line' };

  // Descriptions that say almost nothing about what is in the container.
  const VAGUE = new Set(['goods', 'general goods', 'general cargo', 'assorted goods', 'merchandise', 'products', 'items',
    'parts', 'spare parts', 'accessories', 'equipment', 'samples', 'household goods', 'personal effects']);

  const normalise = (value, type) => {
    const text = String(value ?? '').trim();
    if (type === 'number') {
      const digits = text.replace(/[,\s]/g, '');
      return digits !== '' && !Number.isNaN(Number(digits)) ? String(Number(digits)) : digits.toLowerCase();
    }
    if (type === 'code') return text.toLowerCase().replace(/[^a-z0-9]/g, '');
    return text.toLowerCase().replace(/[.,]/g, '').replace(/\s+/g, ' ');
  };

  // ISO 6346: the last digit of a container number is worked out from the first ten characters.
  const containerIsValid = (value) => {
    const code = String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[A-Z]{4}\d{7}$/.test(code)) return false;
    const letters = {};
    let n = 10;
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      if (n % 11 === 0) n += 1;
      letters[letter] = n;
      n += 1;
    }
    const sum = [...code.slice(0, 10)].reduce(
      (total, c, i) => total + (letters[c] ?? Number(c)) * 2 ** i, 0);
    return (sum % 11) % 10 === Number(code[10]);
  };

  // Compares each detail across every document that shows it.
  const compare = (shipment) => {
    const findings = [];
    for (const field of FIELDS) {
      const seen = Object.keys(DOCS)
        .filter((doc) => field.key in (shipment[doc] ?? {}))
        .map((doc) => ({ doc, value: String(shipment[doc][field.key]).trim() }));

      const groups = new Map();
      for (const item of seen) {
        const id = normalise(item.value, field.type);
        groups.set(id, [...(groups.get(id) ?? []), item]);
      }

      if (groups.size > 1) {
        const ordered = [...groups.values()].sort((a, b) => b.length - a.length);
        let majority = ordered[0].length > ordered[1].length && ordered[0][0].value !== '';
        let why = field.why;
        // With no majority, a container number that passes its own check digit is the likelier one.
        if (!majority && field.key === 'container') {
          const valid = ordered.filter((group) => containerIsValid(group[0].value));
          if (valid.length === 1) {
            ordered.splice(ordered.indexOf(valid[0]), 1);
            ordered.unshift(valid[0]);
            majority = true;
            why = 'Its last digit doesn\u2019t fit the rest of the number, so this one is probably mistyped.';
          }
        }
        findings.push({
          field: field.key, label: field.label, why, kind: 'mismatch', seen,
          expected: majority ? ordered[0][0].value : null,
          odd: (majority ? ordered.slice(1).flat() : seen).map((item) => item.doc),
        });
      } else if (field.key === 'goods' && seen.length > 0 && VAGUE.has(normalise(seen[0].value))) {
        findings.push({
          field: field.key, label: field.label, kind: 'vague', seen, expected: null,
          why: 'It doesn\u2019t say what the goods are, which gives customs a reason to open the container.',
          odd: seen.map((item) => item.doc),
        });
      } else if (field.key === 'container' && seen.length > 0 && !containerIsValid(seen[0].value)) {
        findings.push({
          field: field.key, label: field.label, kind: 'invalid', seen, expected: null,
          why: 'The last digit doesn\u2019t fit the rest of the number, so a character is probably wrong.',
          odd: seen.map((item) => item.doc),
        });
      }
    }
    return findings;
  };

  // Compares the late days on a bill with the days the container was really late.
  const checkBill = ({ freeDays, returnedOnDay, billedDays, rate }) => {
    const lateDays = Math.max(0, returnedOnDay - freeDays);
    return {
      lateDays,
      extraDays: billedDays - lateDays,
      billed: billedDays * rate,
      due: lateDays * rate,
      difference: (billedDays - lateDays) * rate,
    };
  };

  // Adds up daily charges. Bands are [from day, rate per day], in order. Days before the first band are free.
  const portCharges = (days, bands) => {
    let total = 0;
    for (let day = 1; day <= days; day += 1) {
      total += bands.findLast(([from]) => day >= from)?.[1] ?? 0;
    }
    return Math.round(total * 100) / 100;
  };

  return { DOCS, FIELDS, ISSUERS, compare, checkBill, containerIsValid, normalise, portCharges };
})();

if (typeof module !== 'undefined') module.exports = Checks;
