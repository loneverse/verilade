// The damaged pages and the screens from the app. The page pictures are real output from the app's clean-up.
// The details beside them were worked out in advance for the sample scans.
{
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const chips = (holder, items, choose) => {
    const all = Object.entries(items).map(([key, { tab }]) => {
      const chip = el('button', { type: 'button', className: 'chip', textContent: tab });
      chip.addEventListener('click', () => {
        all.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
        choose(key);
      });
      chip.setAttribute('aria-pressed', 'false');
      return chip;
    });
    $(holder).append(...all);
    all[0].click();
  };

  // Each detail is [name, value, note, kind]. "wrong" is a real mistake and "part" can only be partly read.
  const PAGES = {
    packing: { tab: 'Packing list in Chinese, damaged', file: 'packing-list', title: 'What it takes from the Chinese page', details: [
      ['Consignee', 'Tamuko Lighting Ltd', ''],
      ['Goods', 'LED solar garden lights', 'Printed as LED\u592a\u9633\u80fd\u5ead\u9662\u706f'],
      ['Cartons', '604', 'The other two papers say 640', 'wrong'],
      ['Gross weight (kg)', '5,?', 'The corner is torn off. The rest fits 5,760 on the other papers', 'part'],
      ['Country of origin', 'China', 'Printed as \u4e2d\u56fd'],
      ['Container number', 'DEMU 730?82 4', 'Ink hides one digit. The check digit says it\u2019s 5', 'part'],
    ] },
    lading: { tab: 'Bill of lading in French, faded', file: 'bill-of-lading', title: 'What it takes from the French page', details: [
      ['Consignee', 'Tamuko Lighting Ltd', ''],
      ['Goods', 'Solar LED garden lamps', 'Printed as Lampes solaires de jardin \u00e0 LED'],
      ['Cartons', '640', ''],
      ['Gross weight (kg)', '5,760', 'Printed as 5\u00a0760,00\u00a0kg'],
      ['Country of origin', 'Left blank', 'Not on this document', 'blank'],
      ['Container number', 'DEMU 730582 4', ''],
    ] },
  };
  const slide = () => {
    const share = Number($('slide').value);
    $('before').style.clipPath = `inset(0 ${100 - share}% 0 0)`;
    $('seam').style.left = `${share}%`;
  };
  chips('hard-tabs', PAGES, (key) => {
    const page = PAGES[key];
    $('before').src = `samples/hard/${page.file}-before.jpg`;
    $('after').src = `samples/hard/${page.file}-after.jpg`;
    $('before').alt = `${page.tab}: the original scan`;
    $('after').alt = 'The same page after the app cleaned it up';
    $('hard-title').textContent = page.title;
    $('hard-details').replaceChildren(...page.details.map(([name, value, note, kind = '']) => el('li', { className: `stack ${kind}` },
      el('span', { className: 'what', textContent: name }), el('b', { textContent: value }), ...(note ? [el('span', { className: 'note', textContent: note })] : []))));
    slide();
  });
  $('slide').addEventListener('input', slide);

  const SCREENS = {
    home: { tab: 'What needs attention', text: 'The most urgent things first, on every shipment. This is an invented sample company.' },
    compare: { tab: 'Papers', text: 'The papers side by side. The wrong value is circled, and anything hard to read has a note under it.' },
    dates: { tab: 'Deadlines', text: 'Free days at the port and for returning the container, and what each late day has cost so far.' },
    bill: { tab: 'Bills', text: 'Late days counted again, each charge compared with the agreed quote, and charges that look repeated.' },
    credit: { tab: 'Letter of credit', text: 'What the credit says next to what the papers say, before the bank sees them.' },
    translate: { tab: 'Translation', text: 'Any page cleaned up, with an AI translation beside it.' },
  };
  chips('tour-tabs', SCREENS, (key) => {
    $('tour').src = `screens/${key}-wide.webp`;
    $('tour-phone').srcset = `screens/${key}-phone.webp`;
    $('tour').alt = `A screen from the Verilade app. ${SCREENS[key].text}`;
    $('tour-text').textContent = SCREENS[key].text;
  });
}
