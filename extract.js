// Shows how the AI finds the same details on three different layouts.
// This is a prepared example: the positions and values were worked out in advance for the sample scans.
{
  const SCANS = {
    invoice: { file: 'invoice.jpg', ref: 'ZST-3390', fields: {
      consignee: ['Sold to / Consignee', 'Nuru Office Furnishings Ltd', [7.2, 16.6, 21.9, 2.5]],
      goods: ['Description of goods', 'Mesh office chairs', [8.1, 29.3, 15.0, 2.5]],
      hs: ['HS code', '9401.39', [36.3, 29.6, 7.3, 2.4]],
      cartons: ['Ctns', '500', [52.8, 29.7, 3.9, 2.4]],
      weight: ['Total gross weight', '9,250', [21.4, 51.5, 7.5, 2.4]],
      origin: ['Country of origin', 'China', [37.9, 21.9, 5.4, 2.4]] } },
    packing: { file: 'packing-list.jpg', ref: 'PK-3390', fields: {
      consignee: ['SHIP TO', 'NURU OFFICE FURNISHINGS LTD', [23.0, 18.0, 31.8, 2.6]],
      goods: ['DESCRIPTION', 'MESH OFFICE CHAIRS', [18.9, 37.0, 21.6, 2.5]],
      cartons: ['PKGS', '480', [49.9, 46.2, 4.5, 2.3]],
      weight: ['G.W. KG', '9,250', [70.5, 45.9, 6.7, 2.3]],
      origin: ['MADE IN', 'China', [23.2, 25.3, 6.7, 2.3]],
      container: ['CNTR NO', 'DEMU 552107 8', [23.1, 22.9, 15.9, 2.4]] } },
    lading: { file: 'bill-of-lading.jpg', ref: 'SMP-770415', fields: {
      consignee: ['Consignee', 'Nuru Office Furnishings Ltd', [8.1, 16.1, 24.1, 2.3]],
      goods: ['Description of goods', 'Mesh office chairs', [40.1, 41.3, 16.3, 2.3]],
      cartons: ['No. of packages', '500', [26.4, 37.5, 10.9, 2.2]],
      weight: ['Gross weight', '9,250', [77.4, 37.7, 13.0, 2.3]],
      container: ['Container no. / seal', 'DEMU 551207 8', [7.9, 37.4, 15.1, 2.3]] } },
  };
  const NAMES = { invoice: 'Commercial invoice', packing: 'Packing list', lading: 'Bill of lading' };
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const show = (doc, animate) => {
    const scan = SCANS[doc];
    for (const tab of $('scan-tabs').children) tab.setAttribute('aria-pressed', String(tab.dataset.doc === doc));
    const light = (key, on) => document.querySelectorAll(`.extract [data-field="${key}"]`).forEach((n) => n.classList.toggle('lit', on));

    const image = el('img', { src: `samples/${scan.file}`, alt: `Sample ${NAMES[doc].toLowerCase()} with the details the AI looks for outlined`, width: 1000, height: 1414 });
    const marks = Object.entries(scan.fields).map(([key, [, , [x, y, w, h]]], i) => {
      const mark = el('i', { className: 'mark' });
      mark.dataset.field = key;
      mark.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;animation-delay:${i * 160}ms`;
      return mark;
    });
    $('scan').replaceChildren(el('div', { className: animate ? 'sheet draw' : 'sheet' }, image, ...marks));

    $('extracted').replaceChildren(...Checks.FIELDS.map(({ key, label }) => {
      const found = scan.fields[key];
      const order = Object.keys(scan.fields).indexOf(key);
      const row = el('li', { className: found ? '' : 'blank' },
        el('span', { className: 'what', textContent: label }),
        el('b', { textContent: found ? found[1] : 'Left blank' }),
        el('span', { className: 'printed', textContent: found ? `Printed as \u201c${found[0]}\u201d` : 'Not on this document' }));
      row.dataset.field = key;
      if (animate && found) { row.classList.add('draw'); row.style.animationDelay = `${order * 160 + 120}ms`; }
      if (found) {
        row.addEventListener('pointerenter', () => light(key, true));
        row.addEventListener('pointerleave', () => light(key, false));
      }
      return row;
    }));
  };

  $('scan-tabs').append(...Object.keys(SCANS).map((doc) => {
    const tab = el('button', { type: 'button', className: 'chip', textContent: NAMES[doc] });
    tab.dataset.doc = doc;
    tab.addEventListener('click', () => show(doc, true));
    return tab;
  }));

  $('reconcile').addEventListener('click', () => {
    const documents = Object.fromEntries(Object.entries(SCANS).map(([doc, { ref, fields }]) => [doc,
      { reference: ref, fields: Object.fromEntries(Object.entries(fields).map(([key, [, value]]) => [key, value])) }]));
    window.showReadDocuments(documents, 'A prepared example from sample scans. The companies and figures are invented.', false);
  });

  show('packing', false);
}
