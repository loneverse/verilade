// Sends the request to Verilade's server. Until that's running, it writes an email for the person to send.
const $ = (id) => document.getElementById(id);
const form = $('ask');
const ready = SITE.app ? 'server' : 'email';
if (ready === 'email') {
  $('send').textContent = 'Write my request';
  $('how').textContent = 'This writes an email for you to send. Nothing is sent from this page.';
}

const problem = (text, box) => {
  $('problem').textContent = text;
  $('problem').hidden = !text;
  form.querySelectorAll('[aria-invalid]').forEach((one) => one.removeAttribute('aria-invalid'));
  if (box) { box.setAttribute('aria-invalid', 'true'); box.focus(); }
};
const check = () => {
  const { company, name, email } = form.elements;
  if (!company.value.trim()) return ['Fill in your company name.', company];
  if (!name.value.trim()) return ['Fill in your name.', name];
  if (!email.value.trim() || !email.validity.valid) return ['Check your email address. We reply there.', email];
  return null;
};
const letter = (given) => [
  `Hello Ayub,\n\n${given.company} would like a Verilade account.\n\nName: ${given.name}\nEmail: ${given.email}`,
  given.country && `\nCountry: ${given.country}`, given.shipments && `\nShipments a month: ${given.shipments}`, given.note && `\n\nWhat goes wrong most often:\n${given.note}`,
].filter(Boolean).join('');
const show = (title, words, { text, go, label } = {}) => {
  $('sent-title').textContent = title;
  $('sent-words').textContent = words;
  $('sent-text').hidden = !text;
  $('sent-text').textContent = text ?? '';
  $('sent-go').hidden = !go;
  if (go) Object.assign($('sent-go'), { href: go, textContent: label });
  $('again').hidden = ready === 'server';
  form.hidden = true;
  $('sent').hidden = false;
  $('sent').focus();
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const wrong = check();
  if (wrong) { problem(...wrong); return; }
  problem('');
  const given = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()]));
  if (ready === 'email') {
    const text = letter(given);
    show('Your request is ready to send', `Send it to ${SITE.email}. If the button doesn\u2019t open your email, copy the message below.`, { text, label: 'Open my email', go: `mailto:${SITE.email}?subject=${encodeURIComponent('A Verilade account for ' + given.company)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}` });
    return;
  }
  $('send').disabled = true;
  try {
    const reply = await fetch(`${SITE.app}/ask`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(given) });
    if (!reply.ok) throw new Error((await reply.json().catch(() => ({}))).message, { cause: 'told' });
    show('We have your request', `We\u2019ll reply to ${given.email}.`);
  } catch (error) {
    problem(error.cause === 'told' && error.message ? error.message : 'Your request didn\u2019t go through. Check your connection and try again. What you typed is still here.');
  } finally { $('send').disabled = false; }
});
$('again').addEventListener('click', () => { $('sent').hidden = true; form.hidden = false; form.elements.company.focus(); });
