(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Smooth scrolling (Lenis, MIT). Native scrolling stays when motion is reduced.
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ autoRaf: true, anchors: { offset: -72 }, lerp: 0.1 });
  }
  const scrollHandlers = [];
  const onScroll = (fn) => scrollHandlers.push(fn);
  let ticking = false;
  const runScroll = () => { ticking = false; scrollHandlers.forEach((fn) => fn()); };
  const requestScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } };
  if (lenis) lenis.on('scroll', requestScroll);
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);

  // Nav border once the page scrolls
  const nav = document.querySelector('[data-nav]');
  onScroll(() => nav.classList.toggle('is-scrolled', window.scrollY > 8));

  // Mobile menu
  const menu = document.querySelector('[data-menu]');
  const sheet = document.getElementById('sheet');
  const setMenu = (open) => { menu.setAttribute('aria-expanded', String(open)); sheet.hidden = !open; };
  menu.addEventListener('click', () => setMenu(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menu.focus(); } });

  // Split headings into words that rise into place
  document.querySelectorAll('.hero__title, .h2, .brief__title').forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  });

  // Button labels roll on hover
  document.querySelectorAll('.btn').forEach((btn) => {
    const label = btn.textContent.trim();
    btn.innerHTML = `<span class="btn__roll"><span>${label}</span><span aria-hidden="true">${label}</span></span>`;
  });

  // Reveal on scroll, staggered within each group
  const groups = ['.hero__side > *', '.work__head > *', '.services li', '.sprint__head > *', '.plans__head > *', '.plan', '.straight__list p', 'details', '.brief__copy p', '.form', '.foot__grid > *', '.reframe__copy .muted', '.formats'];
  groups.forEach((sel) => document.querySelectorAll(sel).forEach((el, i) => { el.setAttribute('data-reveal', ''); el.style.setProperty('--d', (i % 6) * 70 + 'ms'); }));
  document.querySelectorAll('.plate').forEach((el, i) => el.style.setProperty('--d', i * 90 + 'ms'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  const watch = () => document.querySelectorAll('[data-reveal], .h2, .brief__title, .plate').forEach((el) => io.observe(el));

  // Intro: type, mark, replace, burst, lift. Once per visit.
  const intro = document.querySelector('[data-intro]');
  const hero = document.querySelector('.hero__title');
  const ready = () => {
    root.classList.add('is-ready');
    hero.classList.add('is-in');
    watch();
    requestScroll();
  };
  if (root.classList.contains('has-intro') && intro) {
    if (lenis) lenis.stop();
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      timers.forEach(clearTimeout);
      intro.classList.add('is-out');
      try { sessionStorage.setItem('sf-intro', '1'); } catch (e) {}
      setTimeout(ready, 250);
      setTimeout(() => { root.classList.remove('has-intro'); intro.remove(); if (lenis) lenis.start(); }, 950);
    };
    at(80, () => intro.classList.add('is-boxed', 'is-typed'));
    at(1150, () => intro.classList.add('is-marked'));
    at(1750, () => intro.classList.add('is-deleted'));
    at(2100, () => intro.classList.add('is-replaced'));
    at(2550, () => intro.classList.add('is-burst'));
    at(3250, finish);
    const skip = intro.querySelector('[data-skip]');
    skip.tabIndex = 0;
    intro.addEventListener('click', finish);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); }, { once: true });
  } else {
    if (intro) intro.remove();
    ready();
  }

  // Hero cards: custom cursor, pointer parallax, burst on enter
  const cursor = document.querySelector('[data-cursor]');
  document.querySelectorAll('[data-card]').forEach((card, i) => {
    card.style.setProperty('--i', i);
    if (!fine) return;
    const float = card.querySelector('.card__float');
    card.addEventListener('pointerenter', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--bx', e.clientX - r.left + 'px');
      card.style.setProperty('--by', e.clientY - r.top + 'px');
      card.classList.remove('is-burst'); void card.offsetWidth; card.classList.add('is-burst');
      cursor.style.setProperty('--cx', e.clientX + 'px');
      cursor.style.setProperty('--cy', e.clientY + 'px');
      cursor.style.setProperty('--cs', 1);
    });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cursor.style.setProperty('--cx', e.clientX + 'px');
      cursor.style.setProperty('--cy', e.clientY + 'px');
      if (!reduce) { float.style.setProperty('--px', (x * 26).toFixed(1) + 'px'); float.style.setProperty('--py', (y * 18).toFixed(1) + 'px'); }
    });
    card.addEventListener('pointerleave', () => {
      cursor.style.setProperty('--cs', 0);
      float.style.setProperty('--px', '0px'); float.style.setProperty('--py', '0px');
    });
  });

  // Reframe: one frame becomes four placements as the section scrolls
  const section = document.querySelector('.reframe');
  const stage = document.querySelector('[data-stage]');
  const items = [...document.querySelectorAll('[data-formats] li')];
  const sizeLabel = document.querySelector('[data-size]');
  const aspects = [16 / 9, 4 / 5, 9 / 16, 1];
  const names = ['16:9', '4:5', '9:16', '1:1'];
  const smooth = (x) => x * x * (3 - 2 * x);
  let active = -1;
  onScroll(() => {
    const rect = section.getBoundingClientRect();
    const travel = section.offsetHeight - window.innerHeight;
    const p = clamp(-rect.top / travel);
    const t = p * (aspects.length - 1);
    const k = Math.min(aspects.length - 2, Math.floor(t));
    let g = clamp((t - k - 0.3) / 0.5);
    g = reduce ? (g < 0.5 ? 0 : 1) : smooth(g);
    const a = Math.exp(Math.log(aspects[k]) * (1 - g) + Math.log(aspects[k + 1]) * g);
    const W = stage.clientWidth, H = stage.clientHeight, Hb = Math.max(120, H - 52);
    let w, h;
    if (W / Hb > a) { h = Hb; w = h * a; } else { w = W; h = w / a; }
    const l = (W - w) / 2, top = (Hb - h) / 2;
    stage.style.setProperty('--l', l + 'px');
    stage.style.setProperty('--r_', l + 'px');
    stage.style.setProperty('--t', top + 'px');
    stage.style.setProperty('--b', H - top - h + 'px');
    stage.style.setProperty('--z', (1 + p * 0.06).toFixed(4));
    const idx = Math.round(k + g);
    if (idx !== active) {
      active = idx;
      items.forEach((li, i) => li.classList.toggle('is-on', i === idx));
      sizeLabel.textContent = names[idx];
    }
  });

  // Sprint: a line fills and each day lights up as you read down
  const days = document.querySelector('.days');
  const fill = document.querySelector('[data-days-fill]');
  const dayItems = [...days.children];
  onScroll(() => {
    const r = days.getBoundingClientRect();
    const p = clamp((window.innerHeight * 0.85 - r.top) / (window.innerHeight * 0.6));
    fill.style.setProperty('--fill', p.toFixed(3));
    dayItems.forEach((li, i) => li.classList.toggle('is-lit', reduce || p >= (i + 0.5) / dayItems.length));
  });

  // Brief: the sun rises as the closing panel comes in
  const brief = document.querySelector('.brief');
  const sun = document.querySelector('[data-brief-sun]');
  onScroll(() => {
    const r = brief.getBoundingClientRect();
    const p = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height * 0.4));
    sun.style.setProperty('--rise', (30 - p * 45).toFixed(1) + '%');
  });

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


  // Before and after slider
  const ba = document.querySelector('[data-ba]');
  const range = document.querySelector('[data-ba-range]');
  if (ba && range) {
    const set = () => ba.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', set);
    set();
  }

  // Services: an image peeks beside the cursor
  const peek = document.querySelector('[data-peek]');
  const peekImg = peek && peek.querySelector('img');
  if (fine && peek) {
    const list = document.querySelector('[data-services]');
    let lastX = 0;
    list.querySelectorAll('li').forEach((li) => {
      li.addEventListener('pointerenter', () => { peekImg.src = li.dataset.img; peek.classList.add('is-on'); });
    });
    list.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
    list.addEventListener('pointermove', (e) => {
      const rot = clamp((e.clientX - lastX) * 0.6, -8, 8);
      lastX = e.clientX;
      peek.style.setProperty('--x', e.clientX + 28 + 'px');
      peek.style.setProperty('--y', e.clientY - 160 + 'px');
      if (!reduce) peek.style.setProperty('--rot', rot.toFixed(1) + 'deg');
    });
  }

  // Footer: the sun rises behind the wordmark
  const footSun = document.querySelector('[data-foot-sun]');
  const footMark = document.querySelector('.foot__mark');
  onScroll(() => {
    const r = footMark.getBoundingClientRect();
    const p = clamp((window.innerHeight - r.top) / (r.height + window.innerHeight * 0.3));
    footSun.style.setProperty('--up', (40 - p * 70).toFixed(1) + '%');
  });

  requestScroll();
})();
