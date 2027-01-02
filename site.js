// The two addresses that change when Verilade moves to its own domain and server. Leave one empty until it works.
const SITE = {
  app: '', // The app, once its server is running: https://app.verilade.app
  email: '', // Where people can write to, once the address works: hello@verilade.app
};
// The menu offers Sign in only when there's somewhere to sign in.
document.querySelectorAll('.nav .sign-in').forEach((link) => { link.hidden = !SITE.app; });
