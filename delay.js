// Two containers arrive on the same day. One has papers that agree, the other waits for corrected ones.
{
  const CLEAR_DAYS = 3;
  const $ = (id) => document.getElementById(id);
  const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
  const BOX = '<svg class="box" viewBox="0 0 92 42" aria-hidden="true"><rect x="0" y="0" width="92" height="42"/><path d="M0 2h92M0 40h92M2 0v42M90 0v42M9 7v28M16 7v28M23 7v28M30 7v28M37 7v28M44 7v28M51 7v28M58 7v28M70 2v38M76 8v26M84 8v26"/></svg>';

  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const number = (id, low, high) => clamp(Math.round(Number($(id).value) || 0), low, high);

  $('port').append(...Object.entries(PORTS).map(([id, port]) => new Option(port.name, id)));
  $('currency').append(...CURRENCIES.map((code) => new Option(code, code)));

  const read = () => {
    const base = { fix: Number($('fix').value), times: number('times', 1, 500) };
    const port = PORTS[$('port').value];
    if ($('port').value === 'any') {
      const free = number('ownFree', 0, 30);
      return { ...base, free, currency: $('currency').value, bands: [[free + 1, number('ownRate', 0, 1000000)]] };
    }
    const size = document.querySelector('input[name="size"]:checked').value;
    return { ...base, port, size, free: port.free, currency: port.currency, bands: port.bands[size] };
  };

  // Says in words what the sums are based on.
  const explain = ({ port, size, free, currency, bands }) => {
    const note = $('tariff');
    if (!port) {
      note.textContent = 'These are your numbers. The example allows 3 days to clear once the papers agree. Many ports charge more the longer a container stays.';
      return;
    }
    const rates = bands.map(([from, rate]) => `${showMoney(rate, currency)} a day from day ${from}`);
    const link = Object.assign(document.createElement('a'), { href: port.source[1], textContent: port.source[0] });
    note.replaceChildren(`For a standard ${size} ft import container: ${free} free days, then ${rates.length > 1 ? `${rates.slice(0, -1).join(', ')} and ${rates.at(-1)}` : rates[0]}. Source: `, link,
      '. The example allows 3 days to clear once the papers agree. Other charges can come on top, and rates change, so check the current tariff.');
  };

  // Draws one lane up to a given day.
  const lane = (id, stay, scale, now, free) => {
    const yard = $(id);
    const shown = Math.min(stay, Math.floor(now));
    yard.style.setProperty('--scale', scale);
    yard.innerHTML = `${BOX}<div class="cells">${Array.from({ length: stay }, (_, i) =>
      `<i class="${i < free ? 'free' : 'extra'}${i < shown ? ' on' : ''}"><span>${i + 1}</span></i>`).join('')}</div>`;
    yard.querySelector('.box').style.left = `clamp(0px, calc(${(Math.min(now, stay) / scale) * 100}% ${now >= stay ? '+ 6px' : '- var(--box) / 2'}), calc(100% - var(--box)))`;
    yard.classList.toggle('left', now >= stay);
  };

  const draw = (now = Infinity) => {
    const plan = read();
    const { fix, times, free, currency, bands } = plan;
    const money = (n) => showMoney(n, currency);
    const a = CLEAR_DAYS;
    const b = CLEAR_DAYS + fix;
    const scale = b * 1.16 + 1.4;
    const cost = Checks.portCharges(Math.min(b, Math.floor(now)), bands);
    lane('lane-a', a, scale, now, free);
    lane('lane-b', b, scale, now, free);
    $('fix-out').textContent = fix;
    $('lane-a-state').textContent = now >= a ? `Collected on day ${a}. Port charges: ${money(Checks.portCharges(a, bands))}` : 'Clearing';
    $('lane-b-state').textContent = now >= b ? `Collected on day ${b}. Port charges: ${money(cost)}` : `Held, day ${Math.floor(now)}. Port charges so far: ${money(cost)}`;
    if (now < b) return;
    $('cost-main').textContent = cost > 0
      ? `One wrong number: ${days(fix)} late and ${money(cost)} in port charges`
      : `One wrong number: ${days(fix)} late, still inside the free days`;
    $('cost-year').textContent = cost > 0 && times > 1
      ? `If that happens ${times} times a year, it\u2019s ${money(Math.round(cost) * times)}.`
      : cost > 0 ? '' : 'Move the slider to see when the charges begin.';
  };

  let frame = 0;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; $('play').textContent = 'Watch it happen'; };
  const play = () => {
    stop();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(); return; }
    const total = CLEAR_DAYS + read().fix;
    const length = 2200 + total * 170;
    let start;
    $('play').textContent = 'Play again';
    $('cost-main').textContent = 'Both ships have landed';
    $('cost-year').textContent = 'Watch the second one.';
    const step = (time) => {
      start ??= time;
      const now = ((time - start) / length) * total;
      if (now >= total) { frame = 0; draw(); return; }
      draw(now);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  $('play').addEventListener('click', play);

  const change = () => { stop(); draw(); explain(read()); };
  let billCurrencyChosen = false;
  const usePort = () => {
    const own = $('port').value === 'any';
    $('own').hidden = !own;
    $('sizes').hidden = own;
    if (!billCurrencyChosen) {
      $('billCurrency').value = read().currency;
      $('bill-form').dispatchEvent(new Event('input'));
    }
    change();
  };
  $('port').addEventListener('change', usePort);
  $('currency').addEventListener('change', usePort);
  $('billCurrency').addEventListener('change', () => { billCurrencyChosen = true; });
  for (const id of ['fix', 'times', 'size-20', 'size-40', 'ownFree', 'ownRate']) $(id).addEventListener('input', change);

  $('port').value = nearestPort(Intl.DateTimeFormat().resolvedOptions().timeZone);
  usePort();
}
