(() => {
  const header = document.querySelector('.header');
  const toggle = header.querySelector('.toggle');
  const links = [...header.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash));

  function menu(open) {
    header.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  toggle.addEventListener('click', () => menu(!header.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) menu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('open')) {
      menu(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) menu(false);
  });
  matchMedia('(max-width: 760px)').addEventListener('change', () => menu(false));

  let current = -1;
  function update() {
    header.classList.toggle('scrolled', window.scrollY > 12);
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const limit = header.offsetHeight + innerHeight * .18;
    const next = atEnd ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= limit);
    if (next !== current) {
      links[current]?.removeAttribute('aria-current');
      links[next]?.setAttribute('aria-current', 'location');
      current = next;
    }
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  update();
  document.getElementById('year').textContent = new Date().getFullYear();
})();
