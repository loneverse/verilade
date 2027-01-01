{
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const card = (p) => {
    const slips = el('div', { className: 'slips' }, ...p.shows.map(([paper, value, odd]) =>
      el('div', { className: `slip on-${paper}` }, el('span', { textContent: PAPERS[paper] }), el('b', { className: odd ? 'wrong' : '', textContent: value }))));
    const words = el('div', { className: 'problem-words' },
      el('h2', { textContent: p.title }),
      el('p', { textContent: p.happens }),
      el('p', {}, el('b', { textContent: 'What Verilade does. ' }), p.does));
    const foot = el('div', { className: 'problem-foot' });
    foot.append(p.ready
      ? el('a', { className: 'secondary', href: p.id === 'bill' ? 'index.html#bill' : `index.html#try-${p.id}`, textContent: 'Try it' })
      : p.app ? el('a', { className: 'secondary', href: 'index.html#app', textContent: 'See the app' })
        : el('span', { className: 'next', textContent: 'We\u2019re building this next' }));
    if (p.source) {
      const [name, url] = SOURCES[p.source];
      foot.append(el('span', { className: 'small' }, 'Source: ', el('a', { href: url, textContent: name })));
    }
    words.append(foot);
    return el('article', { className: 'problem', id: p.id }, slips, words);
  };

  const FILTERS = { all: 'All twelve', ...GROUPS };
  const show = (group) => {
    $('problems').replaceChildren(...PROBLEMS.filter((p) => group === 'all' || p.group === group).map(card));
    for (const chip of $('filters').children) chip.setAttribute('aria-pressed', String(chip.dataset.group === group));
  };
  $('filters').append(...Object.entries(FILTERS).map(([group, label]) => {
    const chip = el('button', { type: 'button', className: 'chip', textContent: label });
    chip.dataset.group = group;
    chip.addEventListener('click', () => show(group));
    return chip;
  }));
  show('all');
  const jump = () => { if (location.hash) { show('all'); document.getElementById(location.hash.slice(1))?.scrollIntoView(); } };
  jump();
  addEventListener('hashchange', jump);
}
