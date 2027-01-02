// Sends people to the app. Its server shows the real sign-in page, so a password is never typed on this website.
if (SITE.app) {
  document.getElementById('title').textContent = 'Taking you to sign in';
  document.getElementById('words').textContent = 'If nothing happens, press the button.';
  Object.assign(document.getElementById('go'), { href: `${SITE.app}/`, textContent: 'Sign in' });
  location.replace(`${SITE.app}/`);
}
