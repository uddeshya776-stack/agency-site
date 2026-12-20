// Sunframe · small, dependency-free interactions
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  // Top bar turns solid after the opening starts to scroll away
  const bar = document.getElementById('bar');
  const onScroll = () => bar.classList.toggle('solid', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Phone menu
  const fold = document.getElementById('fold');
  const sheet = document.getElementById('sheet');
  const setMenu = (open) => {
    fold.setAttribute('aria-expanded', String(open));
    fold.textContent = open ? 'Close' : 'Menu';
    sheet.hidden = !open;
  };
  fold.addEventListener('click', () => setMenu(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); fold.focus(); }
  });

  // Entrances: reveal once, as each part reaches the reader
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // Brief form. This is a demo: it checks the fields and confirms, nothing is sent.
  const form = document.getElementById('leadForm');
  const status = document.getElementById('status');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    for (const field of form.querySelectorAll('[required]')) {
      const bad = !field.value.trim() || (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
      field.setAttribute('aria-invalid', String(bad));
      if (bad && !first) first = field;
    }
    if (first) {
      status.className = 'status';
      status.textContent = 'Please fill in your name, business name and a valid email.';
      first.focus();
      return;
    }
    status.className = 'status ok';
    status.textContent = 'Thanks. This is a demo site, so nothing was sent. On the live site we reply within 48 hours.';
    form.querySelector('button[type=submit]').blur();
  });
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.removeAttribute('aria-invalid');
  });

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
