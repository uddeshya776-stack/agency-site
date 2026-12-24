(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- The film: a set of frames, scrubbed by scroll ---------- */
  const film = document.querySelector('[data-film]');
  const stage = document.querySelector('[data-stage]');
  const canvas = document.querySelector('[data-canvas]');
  const ctx = canvas.getContext('2d', { alpha: false });
  const dial = document.querySelector('[data-dial]');
  const clock = document.querySelector('[data-clock]');
  const nav = document.querySelector('[data-nav]');
  const shots = [...document.querySelectorAll('[data-shot]')].map((el) => ({ el, range: el.dataset.shot.split(',').map(Number) }));

  // Landscape and upright screens have their own cut. focus = the part to keep when the edges are cropped.
  // times = where each frame sits in the day, 0 to 1. Frames are packed closer while the sun disc is in view:
  // quarter steps up to the opening picture, half steps until the sun leaves the top, whole steps after that.
  const steps = (rest, open, end) => {
    const out = [];
    for (let f = 0; f <= end; f += f < rest ? 0.25 : f < open ? 0.5 : 1) out.push(f / end);
    return out;
  };
  const cuts = {
    l: { times: steps(3, 10, 63), rest: 3 / 63, w: 1600, h: 900, x: 0.72, y: 0.6 },
    p: { times: steps(2, 7, 47), rest: 2 / 47, w: 720, h: 1280, x: 0.5, y: 1 },
  };
  const upright = matchMedia('(max-aspect-ratio: 9/10)');
  let cut, frames, now = 0, goal = 0, raf = 0, last = 0;
  let rising = false, risen = 0; // the sunrise that plays once when the page opens
  let seen = 0; // the time of day in the picture on screen, which can lag behind on a slow connection

  // The sunrise first, then a coarse pass so the whole day can be scrubbed early, then the frames in between.
  const order = ({ times, rest }) => {
    const n = times.length, out = new Set();
    times.forEach((t, i) => { if (t <= rest) out.add(i); });
    out.add(n - 1);
    [16, 8, 4, 2, 1].forEach((step) => { for (let i = 0; i < n; i += step) out.add(i); });
    return [...out];
  };
  const load = () => {
    const key = upright.matches ? 'p' : 'l';
    cut = cuts[key];
    const mine = frames = new Array(cut.times.length);
    const queue = order(cut);
    const next = () => {
      if (mine !== frames || !queue.length) return;
      const i = queue.shift();
      const img = new Image();
      img.onload = () => { mine[i] = img; if (mine === frames) wake(); next(); };
      img.onerror = next;
      img.src = `assets/film/${key}-${String(i).padStart(2, '0')}.webp`;
    };
    for (let k = 0; k < 4; k++) next();
  };

  const paint = (img, alpha) => {
    const s = Math.max(canvas.width / cut.w, canvas.height / cut.h);
    const w = cut.w * s, h = cut.h * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (canvas.width - w) * cut.x, (canvas.height - h) * cut.y, w, h);
  };
  // Blend the two nearest loaded frames, so slow scrolling never steps.
  const draw = () => {
    const { times } = cut, end = times.length - 1;
    let b = times.findIndex((t) => t >= now), a = times[b] === now ? b : b - 1;
    while (a >= 0 && !frames[a]) a--;
    while (b <= end && !frames[b]) b++;
    const A = frames[a], B = frames[b];
    if (!A && !B) return;
    canvas.classList.add('is-drawn');
    if (!A || !B || a === b) { seen = times[A ? a : b]; paint(A || B, 1); return; }
    seen = now;
    paint(A, 1);
    const mix = (now - times[a]) / (times[b] - times[a]);
    if (mix > 0.01) paint(B, mix);
  };

  const hours = [[0, 330], [0.048, 370], [0.3, 630], [0.55, 870], [0.86, 1180], [1, 1250]];
  const timeAt = (t) => {
    let i = 0;
    while (i < hours.length - 2 && t > hours[i + 1][0]) i++;
    const [t0, m0] = hours[i], [t1, m1] = hours[i + 1];
    const m = Math.round((m0 + (m1 - m0) * (t - t0) / (t1 - t0)) / 5) * 5;
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  };

  // White words before sunrise and after sunset, dark blue ones in between.
  const isDark = (t) => t < 0.028 || t > 0.79;
  // The sun in the logo and on the dial takes the colour of the sun in the film.
  const root = document.documentElement;
  const suns = [[0, 240, 88, 60], [0.05, 255, 138, 61], [0.28, 255, 196, 38], [0.62, 255, 196, 38], [0.86, 255, 128, 84], [1, 255, 226, 160]];
  const sunAt = (t) => {
    let i = 0;
    while (i < suns.length - 2 && t > suns[i + 1][0]) i++;
    const [a, b] = [suns[i], suns[i + 1]], f = (t - a[0]) / (b[0] - a[0]);
    return `rgb(${[1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)).join(' ')})`;
  };

  const HOLD = [0.03, 0.9]; // short rests on the first and last frame
  const travel = () => film.offsetHeight - innerHeight;
  const tick = (ts) => {
    const dt = Math.min(50, ts - (last || ts - 16)); last = ts;
    if (rising) {
      // Hold the first frame until the whole sunrise has loaded.
      if (cut.times.every((t, i) => t > cut.rest || frames[i])) risen = Math.min(1, risen + dt / 2800);
      now = cut.rest * (1 - (1 - risen) ** 3);
      if (risen === 1 || goal !== cut.rest) rising = false;
    } else now += (goal - now) * (reduce ? 1 : 1 - Math.exp(-dt / 110));
    if (Math.abs(goal - now) < 0.0004) now = goal;
    draw();
    stage.classList.toggle('is-light', isDark(seen));
    root.style.setProperty('--dot', sunAt(now));
    shots.forEach(({ el, range }) => el.classList.toggle('is-on', now >= range[0] && now < range[1]));
    const time = timeAt(now);
    if (clock.textContent !== time) { clock.textContent = time; dial.setAttribute('aria-valuetext', time); }
    if (document.activeElement !== dial || !dial.matches(':active')) dial.value = Math.round(now * 1000);
    paintNav();
    if (now !== goal) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const size = () => {
    const r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const k = Math.min(dpr, Math.max(1, cut.w / r.width, cut.h / r.height)); // never larger than the source needs
    canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k);
    ctx.imageSmoothingQuality = 'high';
    if (frames.some(Boolean)) draw();
  };

  /* ---------- Nav: colour follows what is behind it ---------- */
  const dark = document.getElementById('work');
  let lastY = scrollY;
  const paintNav = () => {
    const inFilm = film.getBoundingClientRect().bottom > 60;
    const d = dark.getBoundingClientRect();
    nav.classList.toggle('is-light', inFilm ? isDark(seen) : d.bottom > 60);
    nav.classList.toggle('is-solid', !inFilm);
  };
  const onScroll = () => {
    const y = scrollY;
    if (Math.abs(y - lastY) > 6) {
      const pastFilm = film.getBoundingClientRect().bottom < innerHeight * 0.6;
      nav.classList.toggle('is-away', pastFilm && y > lastY);
      lastY = y;
    }
    goal = cut.rest + (1 - cut.rest) * clamp((y / travel() - HOLD[0]) / (HOLD[1] - HOLD[0]), 0, 1);
    paintNav();
    if (goal !== now) wake();
  };
  nav.addEventListener('focusin', () => nav.classList.remove('is-away'));

  // Dragging the sun moves the page, so scroll and dial always agree.
  dial.addEventListener('input', () => {
    const t = clamp((dial.value / 1000 - cut.rest) / (1 - cut.rest), 0, 1);
    scrollTo({ top: t === 0 ? 0 : (HOLD[0] + t * (HOLD[1] - HOLD[0])) * travel(), behavior: 'instant' });
  });

  dial.addEventListener('change', wake); // on release, the dial settles back to where the page is

  load(); size(); onScroll();
  if (scrollY < 4 && !reduce) rising = true; else now = goal;
  wake();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); onScroll(); });
  upright.addEventListener('change', () => { load(); size(); onScroll(); });

  /* ---------- Sample ads: one switch recuts all three ---------- */
  const clips = document.querySelector('[data-clips]');
  const buttons = [...document.querySelectorAll('[data-format]')];
  // Share of the tall frame trimmed from the top. The rest comes off the bottom.
  const trim = { '9/16': 0, '4/5': 0.16, '1/1': 0.17 };
  let format = '9/16';
  const recut = () => {
    const [x, y] = format.split('/').map(Number);
    const w = clips.querySelector('.clip__view').offsetWidth;
    const full = w * 16 / 9, top = full * trim[format];
    clips.dataset.cut = format;
    clips.style.setProperty('--top', `${top}px`);
    clips.style.setProperty('--cut', `${full - top - w * y / x}px`);
  };
  buttons.forEach((b) => b.addEventListener('click', () => {
    format = b.dataset.format;
    buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    recut();
  }));
  recut();
  addEventListener('resize', recut);

  // Clips download and play only while they are on screen.
  const io = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) { v.pause(); return; }
    if (!v.src) v.src = v.dataset.src;
    if (reduce) v.controls = true; else v.play().catch(() => {});
  }), { rootMargin: '10% 0px', threshold: 0.15 });
  document.querySelectorAll('video[data-src]').forEach((v) => io.observe(v));

  /* ---------- Brief form: checks the fields; not connected to an inbox yet ---------- */
  const form = document.querySelector('[data-form]');
  const msg = document.querySelector('[data-msg]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { email, site } = form.elements;
    const okEmail = email.value.trim() !== '' && email.checkValidity();
    const okSite = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(site.value.trim());
    email.setAttribute('aria-invalid', String(!okEmail));
    site.setAttribute('aria-invalid', String(!okSite));
    if (!okEmail) { msg.textContent = 'Enter an email address, like you@yourbrand.com.'; email.focus(); return; }
    if (!okSite) { msg.textContent = 'Enter a web address, like yourbrand.com.'; site.focus(); return; }
    msg.textContent = 'This is a demo form, so nothing was sent.';
  });
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
})();
