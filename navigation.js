// Restore scroll and keyboard focus when navigating browser history.
const navigatePortfolioRoute = (() => {
  const entryKey = 'portfolioRouteIndex';
  const positions = new Map();
  const publicPages = new Set(['home', 'cv', 'work', 'library', 'project', 'contact']);
  let index = history.state?.[entryKey] ?? 0;
  let sequence = index;
  let currentURL = location.href;

  function markEntry(value) {
    history.replaceState({...history.state, [entryKey]: value}, '');
  }
  if (history.state?.[entryKey] == null) markEntry(index);

  function readPage(url) {
    const [first, second] = new URL(url).hash.slice(1).split('/');
    const preview = first === 'preview';
    return {name: (preview ? second : first) || 'home', preview};
  }

  function savePosition(link) {
    if (currentURL !== location.href) return;
    const previous = positions.get(index);
    positions.set(index, {y: scrollY, link: link || previous?.link});
  }
  window.addEventListener('scroll', () => savePosition(), {passive: true});
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (link) savePosition(link.hash);
  }, true);

  return function navigate(event, render) {
    if (event.newURL !== location.href) return;
    const previous = readPage(event.oldURL);
    const next = readPage(event.newURL);
    const entry = history.state?.[entryKey];
    const traversing = Number.isInteger(entry);
    index = traversing ? entry : ++sequence;
    sequence = Math.max(sequence, index);
    if (!traversing) markEntry(index);
    currentURL = event.newURL;

    if (!publicPages.has(previous.name) || !publicPages.has(next.name) ||
        previous.preview !== next.preview || document.querySelector('.device-stage')) {
      render();
      return;
    }

    const destination = traversing && positions.get(index);
    render({scroll: false});
    window.scrollTo({top: destination?.y || 0, behavior: 'instant'});
    const main = document.querySelector('main');
    const restoreLink = destination?.link;
    const target = restoreLink && [...document.querySelectorAll('a[href^="#"]')]
      .find(link => link.hash === restoreLink);
    const activeFilter = previous.name === next.name && ['work', 'project'].includes(next.name)
      && [...document.querySelectorAll('.filters [aria-current="page"]')]
        .find(link => link.hash === location.hash);

    if (main) main.tabIndex = -1;
    (target || activeFilter || main)?.focus({preventScroll: true});
  };
})();
