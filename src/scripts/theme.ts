// Dark, whatever the Mac is set to, until somebody presses the switch for light. That's kept, and
// put on the page by the script at the top of Base.astro.
const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>('#theme')!;
const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;

const show = () => {
  const light = root.dataset.theme === 'light';
  const label = light ? 'Use dark mode' : 'Use light mode';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.toggleAttribute('data-night', !light);
  bar.content = light ? '#fff6ee' : '#1b1533';
  // The pictures of the app are dark ones, unless told.
  for (const source of document.querySelectorAll<HTMLSourceElement>('source[data-day]')) {
    source.media = light ? 'all' : 'not all';
  }
};

button.addEventListener('click', () => {
  const light = root.dataset.theme !== 'light';
  if (light) root.dataset.theme = 'light';
  else delete root.dataset.theme;
  try {
    if (light) localStorage.setItem('theme', 'light');
    else localStorage.removeItem('theme');
  } catch {
    // It lasts for as long as the page does.
  }
  show();
});
show();
button.hidden = false;
