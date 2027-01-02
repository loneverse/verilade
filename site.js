// The two addresses that change when Verilade moves to its own domain and server. Leave one empty until it works.
const SITE = {
  app: '', // The app, once its server is running: https://app.verilade.app
  email: 'hello@verilade.app', // Where people can write to. Cloudflare forwards it to Ayub.
};
// The menu offers Sign in only when there's somewhere to sign in.
document.querySelectorAll('.nav .sign-in').forEach((link) => { link.hidden = !SITE.app; });
// Some computers have no email app, and then an email button does nothing. So pressing one also copies the address, and says so.
document.addEventListener('click', async (event) => {
  const link = event.target.closest?.('a[href^="mailto:"]');
  if (!link) return;
  const address = link.href.slice(7).split('?')[0];
  if (!await navigator.clipboard?.writeText(address).then(() => true, () => false)) return;
  const note = document.querySelector('.copied') ?? document.body.appendChild(Object.assign(document.createElement('p'), { className: 'copied', role: 'status' }));
  note.textContent = `${address} is copied, in case your email doesn\u2019t open.`;
  clearTimeout(note.timer);
  note.timer = setTimeout(() => note.remove(), 6000);
});
