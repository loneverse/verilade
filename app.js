{
  const CLEAN = {
    invoice: { consignee: 'Tamu Home Supplies Ltd', goods: 'Ceramic floor tiles', hs: '6907.21', cartons: '620', weight: '12,480', origin: 'China' },
    packing: { consignee: 'Tamu Home Supplies Ltd', goods: 'Ceramic floor tiles', cartons: '620', weight: '12,480', origin: 'China', container: 'DEMU 304918 0' },
    lading: { consignee: 'Tamu Home Supplies Ltd', goods: 'Ceramic floor tiles', hs: '6907.21', cartons: '620', weight: '12,480', container: 'DEMU 304918 0' },
  };
  // Each problem changes only the values that go wrong.
  const SCENARIOS = {
    all: ['Three at once', { packing: { cartons: '602' }, lading: { consignee: 'Tamu Home Supply Ltd', weight: '12,840' } }],
    cartons: ['Quantity', { packing: { cartons: '602' } }],
    weight: ['Weight', { lading: { weight: '12,840' } }],
    consignee: ['Name', { lading: { consignee: 'Tamu Home Supply Ltd' } }],
    container: ['Container number', { packing: { container: 'DEMU 304198 0' } }],
    goods: ['Vague goods', { invoice: { goods: 'Spare parts' }, packing: { goods: 'Spare parts' }, lading: { goods: 'Spare parts' } }],
    hs: ['HS code', { lading: { hs: '6907.23' } }],
    origin: ['Origin', { packing: { origin: 'United Arab Emirates' } }],
  };
  const TITLES = {
    invoice: ['Commercial invoice', 'Typed by the supplier, no. INV-2071'],
    packing: ['Packing list', 'Typed by the warehouse, no. PL-2071'],
    lading: ['Bill of lading', 'Typed by the shipping line, no. BL-88314'],
  };
  const LEAD = document.getElementById('lead').textContent;
  const SOURCE = document.getElementById('source').textContent;

  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const list = (items) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const money = (n) => showMoney(n, $('billCurrency').value);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const goTo = (node) => node.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });

  const build = (name) => Object.fromEntries(Object.keys(CLEAN).map((doc) => [doc, { ...CLEAN[doc], ...SCENARIOS[name][1][doc] }]));
  const sampleRefs = () => Object.fromEntries(Object.keys(TITLES).map((doc) => [doc, TITLES[doc][1]]));

  let shipment = build('all');
  let refs = sampleRefs();
  let checked = false;
  let fromFiles = false;

  // ---- Documents ----
  const ring = () => {
    const holder = document.createElement('div');
    holder.innerHTML = '<svg class="ring" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M58 3C30 0 3 7 2 20c-1 13 24 18 50 17 27-1 47-7 46-19C97 7 72 2 44 5"/></svg>';
    return holder.firstChild;
  };

  const drawDocs = () => {
    $('docs').replaceChildren(...Object.keys(TITLES).map((doc) => {
      const missing = !shipment[doc];
      const lines = Checks.FIELDS.map((field) => {
        const name = el('span', { className: 'name', textContent: field.label });
        if (missing || !(field.key in shipment[doc])) {
          return el('div', { className: 'line' }, name, el('span', { className: 'none', textContent: missing ? 'No document' : 'Not on this document' }));
        }
        const input = el('input', { value: shipment[doc][field.key], id: `${doc}-${field.key}`, autocomplete: 'off', spellcheck: false, size: 1 });
        const sizer = el('span', { className: 'sizer', ariaHidden: 'true' });
        const fit = () => { sizer.textContent = input.value || ' '; };
        fit();
        input.addEventListener('input', () => {
          shipment[doc][field.key] = input.value;
          fit();
          if (checked) showResults();
        });
        const line = el('label', { className: 'line' }, name, el('span', { className: 'spot' }, sizer, input, ring()));
        line.dataset.at = `${doc}-${field.key}`;
        return line;
      });
      return el('article', { className: `doc ${doc}` },
        el('h3', { textContent: TITLES[doc][0] }), el('p', { className: 'ref', textContent: refs[doc] }), ...lines);
    }));
  };

  const setValue = (doc, key, value) => {
    shipment[doc][key] = value;
    const input = $(`${doc}-${key}`);
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  // ---- Findings ----
  const headline = (f) => {
    if (f.kind === 'invalid') return 'The container number doesn\u2019t add up';
    if (f.kind === 'vague') return 'Goods: the description is too vague';
    if (!f.expected) return `${f.label}: the documents disagree`;
    return `${f.label}: check the ${list(f.odd.map((d) => Checks.DOCS[d]))}`;
  };

  const drawFinding = (f) => {
    const values = el('ul', { className: 'values' }, ...f.seen.map(({ doc, value }) =>
      el('li', { className: f.odd.includes(doc) ? 'is-odd' : '' },
        el('span', { textContent: TITLES[doc][0] }), el('b', { textContent: value || 'Empty' }))));
    const who = f.kind === 'vague' ? Checks.ISSUERS.invoice : list(f.odd.map((d) => Checks.ISSUERS[d]));
    const words = el('div', {}, el('h3', { textContent: headline(f) }), el('p', { textContent: f.why }),
      el('p', { className: 'who' }, el('b', { textContent: f.expected || f.kind === 'vague' ? 'Who fixes it: ' : 'Who to ask: ' }), who));
    if (f.expected) {
      const button = el('button', { type: 'button', className: 'secondary', textContent: `Change to ${f.expected}` });
      button.addEventListener('click', () => {
        f.odd.forEach((doc) => setValue(doc, f.field, f.expected));
        $('verdict').scrollIntoView({ block: 'nearest' });
      });
      words.append(button);
    }
    return el('li', { className: 'finding' }, words, values);
  };

  const writeRequest = (findings) => {
    const points = findings.map((f, i) => {
      if (f.kind === 'vague') return `${i + 1}. ${f.label}: the documents only say \u201c${f.seen[0].value}\u201d. Please describe the goods in full.`;
      const seen = f.seen.map(({ doc, value }) => `the ${Checks.DOCS[doc]} shows ${value || 'nothing'}`);
      return `${i + 1}. ${f.label}: ${list(seen)}.`;
    });
    return [
      'Subject: Please confirm these details before the cargo arrives', '',
      'Hello,', '',
      `We compared the documents for this shipment and found ${count(findings.length, 'detail')} to confirm:`, '',
      ...points, '',
      'Could you tell us what is correct, and send amended documents where needed? Sorting this out now should help to avoid questions at customs.', '',
      'Thank you.',
    ].join('\n');
  };

  const showResults = (animate = false) => {
    const findings = Checks.compare(shipment);
    const odd = new Set(findings.flatMap((f) => f.odd.map((doc) => `${doc}-${f.field}`)));
    let step = 0;
    document.querySelectorAll('.line[data-at]').forEach((line) => {
      const on = odd.has(line.dataset.at);
      line.classList.toggle('odd', on);
      line.classList.toggle('draw', on && animate);
      if (on) line.querySelector('.ring').style.animationDelay = `${step++ * 220}ms`;
    });

    $('findings').replaceChildren(...findings.map(drawFinding));
    $('results-grid').hidden = findings.length === 0;
    $('request').hidden = findings.length === 0;
    $('request-text').textContent = findings.length ? writeRequest(findings) : '';

    const supplied = Object.keys(TITLES).filter((doc) => shipment[doc]).length;
    let verdict = 'The documents agree';
    let note = 'Every detail we compare is the same on each document. Change any value above to see it checked again.';
    if (supplied < 2) {
      verdict = 'Add another document to compare';
      note = 'One document can\u2019t disagree with itself. Choose at least two from the same shipment.';
    } else if (findings.length) {
      verdict = findings.length === 1 && findings[0].kind === 'vague' ? 'The papers agree, but they don\u2019t say enough'
        : `${count(findings.length, 'detail doesn\u2019t match', 'details don\u2019t match')}`;
      note = 'Found before the cargo lands, each of these is one message to the right company.';
    }
    if (fromFiles && supplied > 1) {
      const alone = Checks.FIELDS.filter((f) => Object.values(shipment).filter((d) => d && f.key in d).length < 2);
      if (alone.length) note += ` Not compared, because fewer than two documents show it: ${list(alone.map((f) => f.label.toLowerCase().replace('hs', 'HS')))}.`;
    }
    $('verdict').textContent = verdict;
    $('verdict-note').textContent = note;
  };

  const markChip = (name) => {
    for (const chip of $('scenarios').children) chip.setAttribute('aria-pressed', String(chip.dataset.name === name));
  };

  const useSample = (name) => {
    shipment = build(name);
    refs = sampleRefs();
    fromFiles = false;
    $('lead').textContent = LEAD;
    $('source').textContent = SOURCE;
    document.dispatchEvent(new Event('demo-reset'));
    markChip(name);
    drawDocs();
  };

  const check = () => {
    checked = true;
    showResults(true);
    $('check').textContent = 'Run it again';
    $('reset').hidden = false;
  };

  $('scenarios').append(...Object.entries(SCENARIOS).map(([name, [label]]) => {
    const chip = el('button', { type: 'button', className: 'chip', textContent: label });
    chip.dataset.name = name;
    chip.addEventListener('click', () => { useSample(name); check(); });
    return chip;
  }));

  $('check').addEventListener('click', check);

  $('reset').addEventListener('click', () => {
    checked = false;
    useSample('all');
    $('findings').replaceChildren();
    $('results-grid').hidden = true;
    $('verdict').textContent = 'Can you spot them first?';
    $('verdict-note').textContent = 'Three details change from one document to the next. Find them, then press the button.';
    $('check').textContent = 'Run Verilade';
    $('reset').hidden = true;
    $('check').focus();
  });

  $('copy').addEventListener('click', async () => {
    let label = 'Copied';
    try {
      await navigator.clipboard.writeText($('request-text').textContent);
    } catch {
      getSelection().selectAllChildren($('request-text'));
      label = 'Selected. Press Ctrl+C';
    }
    $('copy').textContent = label;
    setTimeout(() => { $('copy').textContent = 'Copy it'; }, 2200);
  });

  // ---- Bill ----
  $('billCurrency').append(...CURRENCIES.map((code) => el('option', { value: code, textContent: code })));
  const BILL = ['freeDays', 'returnedOnDay', 'billedDays', 'rate'];
  const drawBill = () => {
    const values = Object.fromEntries(BILL.map((id) => {
      const input = $(id);
      const n = Math.round(Number(input.value) || 0);
      return [id, Math.min(Number(input.max), Math.max(Number(input.min), n))];
    }));
    const bill = Checks.checkBill(values);
    const { freeDays, returnedOnDay, billedDays, rate } = values;
    const total = Math.max(freeDays + billedDays, returnedOnDay);

    $('days').replaceChildren(...Array.from({ length: total }, (_, i) => {
      const day = i + 1;
      const kind = day <= freeDays ? 'free' : day <= returnedOnDay ? 'late' : 'extra';
      return el('div', { className: `day ${kind}` }, el('span', { textContent: day }));
    }));
    $('days').setAttribute('aria-label',
      `${count(freeDays, 'free day')}, ${count(bill.lateDays, 'late day')}, ${count(billedDays, 'day')} billed`);

    const { extraDays, difference } = bill;
    $('bill-result').textContent = difference > 0
      ? `${money(difference)} to question on this container`
      : difference < 0 ? 'This bill is lower than expected' : 'This bill matches the dates';
    $('bill-maths').textContent = `Billed ${count(billedDays, 'late day')} at ${money(rate)}, which is ${money(bill.billed)}. `
      + `The dates show ${count(bill.lateDays, 'late day')}, which is ${money(bill.due)}`
      + (extraDays > 0 ? `. That\u2019s ${count(extraDays, 'day')} too many.` : '.');
  };
  $('bill-form').addEventListener('input', drawBill);
  $('bill-form').addEventListener('submit', (event) => event.preventDefault());

  // ---- Problem list ----
  $('problem-index').append(...Object.entries(GROUPS).map(([group, label]) =>
    el('div', {}, el('h3', { textContent: label }), el('ul', {}, ...PROBLEMS.filter((p) => p.group === group).map((p) =>
      el('li', {}, el('a', { href: `problems.html#${p.id}`, textContent: p.title })))))));

  // Puts documents read from files into the page, then checks them.
  window.showReadDocuments = (documents, source, live = true) => {
    const by = live ? 'Read by AI' : 'From the sample scan';
    shipment = Object.fromEntries(Object.keys(TITLES).map((doc) => [doc, documents[doc]?.fields ?? null]));
    refs = Object.fromEntries(Object.keys(TITLES).map((doc) => [doc,
      documents[doc] ? (documents[doc].reference ? `${by}, no. ${documents[doc].reference}` : `${by}, no number found`) : 'Not in your files']));
    fromFiles = true;
    $('source').textContent = source;
    $('lead').textContent = live ? 'AI read these from the files. You can correct any value by typing over it.'
      : 'These details come from the three scans. Verilade has compared them and circled what doesn\u2019t match.';
    markChip('');
    drawDocs();
    check();
    goTo($('try'));
  };

  drawDocs();
  drawBill();
  markChip('all');

  const fromLink = () => {
    const name = location.hash.replace('#try-', '');
    if (!location.hash.startsWith('#try-') || !Object.hasOwn(SCENARIOS, name)) return;
    useSample(name);
    check();
    $('docs').scrollIntoView();
  };
  fromLink();
  addEventListener('hashchange', fromLink);
}
