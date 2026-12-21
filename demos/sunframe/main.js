(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav border once the page scrolls
  const nav = document.querySelector('[data-nav]');
  const onNav = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onNav();
  window.addEventListener('scroll', onNav, { passive: true });

  // Mobile menu
  const menu = document.querySelector('[data-menu]');
  const sheet = document.getElementById('sheet');
  const setMenu = (open) => { menu.setAttribute('aria-expanded', String(open)); sheet.hidden = !open; };
  menu.addEventListener('click', () => setMenu(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menu.focus(); } });

  // Reframe: one frame becomes four placements as the section scrolls
  const section = document.querySelector('.reframe');
  const stage = document.querySelector('[data-stage]');
  const items = [...document.querySelectorAll('[data-formats] li')];
  const sizeLabel = document.querySelector('[data-size]');
  const ad = document.querySelector('[data-ad]');
  const aspects = [16 / 9, 4 / 5, 9 / 16, 1];
  const names = ['16:9', '4:5', '9:16', '1:1'];
  const smooth = (x) => x * x * (3 - 2 * x);
  let active = -1;
  let ticking = false;

  const draw = () => {
    ticking = false;
    const rect = section.getBoundingClientRect();
    const travel = section.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / travel));
    const t = p * (aspects.length - 1);
    const k = Math.min(aspects.length - 2, Math.floor(t));
    const f = t - k;
    let g = Math.min(1, Math.max(0, (f - 0.3) / 0.5));
    g = reduce ? (g < 0.5 ? 0 : 1) : smooth(g);
    const a = Math.exp(Math.log(aspects[k]) * (1 - g) + Math.log(aspects[k + 1]) * g);

    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const reserve = 52;
    const Hb = Math.max(120, H - reserve);
    let w, h;
    if (W / Hb > a) { h = Hb; w = h * a; } else { w = W; h = w / a; }
    const l = (W - w) / 2;
    const top = (Hb - h) / 2;
    const b = H - top - h;
    stage.style.setProperty('--l', l + 'px');
    stage.style.setProperty('--r_', l + 'px');
    stage.style.setProperty('--t', top + 'px');
    stage.style.setProperty('--b', b + 'px');
    stage.style.setProperty('--z', (1 + p * 0.06).toFixed(4));

    const idx = Math.round(k + g);
    if (idx !== active) {
      active = idx;
      items.forEach((li, i) => li.classList.toggle('is-on', i === idx));
      sizeLabel.textContent = names[idx];
      ad.dataset.format = names[idx];
    }
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  if (section && stage) {
    draw();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }

  // Work reel arrows
  const reel = document.querySelector('[data-reel]');
  document.querySelectorAll('[data-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = reel.querySelector('.plate').getBoundingClientRect().width + 20;
      reel.scrollBy({ left: step * Number(btn.dataset.scroll), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // Brief form: checks fields, not connected to a mailbox yet
  const form = document.querySelector('[data-form]');
  const msg = document.querySelector('[data-msg]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    form.querySelectorAll('input[required]').forEach((input) => {
      const ok = input.value.trim() !== '' && input.checkValidity();
      input.setAttribute('aria-invalid', String(!ok));
      if (!ok && !first) first = input;
    });
    if (first) {
      msg.textContent = 'Please check the highlighted field: ' + first.labels[0].textContent.toLowerCase() + '.';
      msg.classList.add('is-error');
      first.focus();
      return;
    }
    msg.classList.remove('is-error');
    msg.textContent = 'Thanks. This demo form is not connected yet, so nothing was sent.';
  });
  form.addEventListener('input', (e) => { if (e.target.matches('[aria-invalid="true"]') && e.target.checkValidity() && e.target.value.trim()) e.target.removeAttribute('aria-invalid'); });
})();
