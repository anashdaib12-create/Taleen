(() => {
  const d = document, root = d.documentElement, body = d.body;
  const RM = root.classList.contains('rm');
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mobile = () => innerWidth < 760;
  const LABEL = { riyadh: 'تطبيقات التوصيل', outside: 'المتجر الإلكتروني' };

  /* ---------------- video helpers ---------------- */
  function srcFor(v) { return (mobile() && v.dataset.srcM) || v.dataset.src; }
  function loadVid(v) { if (!v.dataset.loaded && v.dataset.src) { v.src = srcFor(v); v.dataset.loaded = 1; v.load(); } }
  function play(v) { loadVid(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  const flagVid = $('.hero-flag'), prodVid = $('.hero-prod');
  loadVid(flagVid);

  /* ---------------- ingredient videos: load and play only while on screen ---------------- */
  const ingVids = $$('.ing__vid');
  if (!RM && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) play(e.target); else e.target.pause(); }), { rootMargin: '120px 0px' });
    ingVids.forEach(v => vio.observe(v));
  }

  /* ---------------- region ---------------- */
  function getRegion() { return root.dataset.region || null; }
  function setRegion(r) {
    root.dataset.region = r;
    try { localStorage.setItem('taleen-region', r); } catch (e) {}
    syncLabels();
    const o = $('[data-order]'); if (o) o.classList.remove('choosing');
  }
  function syncLabels() {
    const r = getRegion();
    $$('[data-region-label]').forEach(el => el.textContent = r ? LABEL[r] : (el.closest('.region-pill') ? 'طريقة الطلب' : 'غير محدّدة'));
    $$('.opt').forEach(b => b.setAttribute('aria-pressed', b.dataset.region === r ? 'true' : 'false'));
  }
  syncLabels();

  /* ---------------- gate ---------------- */
  const gate = $('#gate');
  let gateReturn = null;
  function openGate(fromUser) {
    gate.hidden = false; gate.classList.remove('out');
    body.classList.add('locked');
    const bg = $('.gate__bg', gate); play(bg);
    gateReturn = fromUser ? d.activeElement : null;
    setTimeout(() => $('.opt', gate).focus({ preventScroll: true }), 60);
  }
  function closeGate() {
    gate.classList.add('out');
    body.classList.remove('locked');
    setTimeout(() => { gate.hidden = true; $('.gate__bg', gate).pause(); }, 800);
    if (gateReturn) gateReturn.focus({ preventScroll: true });
    play(flagVid);
  }
  $$('.opt', gate).forEach(b => b.addEventListener('click', () => { setRegion(b.dataset.region); closeGate(); }));
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && !gate.hidden && getRegion()) closeGate(); });
  $$('[data-change-region]').forEach(b => b.addEventListener('click', () => { closeMenu(); openGate(true); }));
  $$('[data-set-region]').forEach(b => b.addEventListener('click', () => setRegion(b.dataset.setRegion)));
  const tog = $('[data-toggle-region]');
  if (tog) tog.addEventListener('click', () => $('[data-order]').classList.add('choosing'));

  function afterIntro() {
    body.classList.remove('locked');
    if (!getRegion()) openGate(false); else play(flagVid);
  }

  /* ---------------- intro ---------------- */
  const intro = $('#intro');
  function runIntro() {
    if (root.classList.contains('no-intro') || !intro) { afterIntro(); return; }
    body.classList.add('locked');
    const svg = $('.ilogo', intro);
    const inks = {}; $$('.ink', svg).forEach(p => { const L = p.getTotalLength(); inks[p.dataset.ink] = { p, L }; p.style.strokeDasharray = L + ' ' + (L + 2); p.style.strokeDashoffset = L; });
    const nib = $('.nib', svg);
    const sp = $$('.lg-sp', svg), reg = $('.lg-reg', svg), t1 = $('.lg-tag1', svg), t2 = $('.lg-tag2', svg);
    sp.forEach(s => { s.style.transformBox = 'fill-box'; s.style.transformOrigin = '50% 100%'; });
    const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // easeInOutCubic
    const oq = x => 1 - Math.pow(1 - x, 3);
    const back = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const strokes = [['t', 180, 900], ['lam', 940, 1960], ['d1', 1960, 2160], ['d2', 2060, 2260]];
    let done = false, start = null;
    function frame(now) {
      if (done) return;
      if (start === null) start = now;
      const t = RM ? 99999 : now - start;
      let nibOn = false;
      for (const [k, a, b] of strokes) {
        const s = inks[k]; if (!s) continue;
        const k2 = io(seg(t, a, b));
        s.p.style.strokeDashoffset = s.L * (1 - k2);
        if (t >= a && t <= b) { const pt = s.p.getPointAtLength(s.L * k2); nib.setAttribute('cx', pt.x); nib.setAttribute('cy', pt.y); nibOn = true; }
      }
      nib.style.opacity = nibOn ? 1 : 0;
      sp.forEach((s, i) => { const k = seg(t, 2000 + i * 120, 2400 + i * 120); s.style.opacity = k ? 1 : 0; s.style.transform = `translateY(${(1 - oq(k)) * -26}px) scale(${back(k)})`; });
      const k1 = oq(seg(t, 2300, 2750)); t1.style.opacity = k1; t1.style.transform = `translateY(${(1 - k1) * 8}px)`;
      reg.style.opacity = oq(seg(t, 2500, 2800));
      const k2 = oq(seg(t, 2450, 2950)); t2.style.opacity = k2; t2.style.transform = `translateY(${(1 - k2) * 10}px)`;
      if (t < 3350 && !RM) requestAnimationFrame(frame); else finish();
    }
    function finish() {
      if (done) return; done = true;
      Object.values(inks).forEach(s => s.p.style.strokeDashoffset = 0);
      sp.forEach(s => { s.style.opacity = 1; s.style.transform = 'none'; });
      [t1, t2, reg].forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); nib.style.opacity = 0;
      try { sessionStorage.setItem('taleen-intro', '1'); } catch (e) {}
      setTimeout(() => {
        intro.classList.add('out');
        afterIntro();
        setTimeout(() => intro.remove(), 1000);
      }, RM ? 700 : 150);
    }
    $('[data-skip]', intro).addEventListener('click', finish);
    requestAnimationFrame(frame);
  }
  if (d.fonts && d.fonts.ready) Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(runIntro); else runIntro();

  /* ---------------- header / menu ---------------- */
  const hdr = $('#hdr'), hero = $('#hero'), burger = $('.burger'), menu = $('#menu');
  function closeMenu() { if (menu.hidden) return; menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); body.classList.remove('menu-open', 'locked'); }
  burger.addEventListener('click', () => {
    if (menu.hidden) { menu.hidden = false; burger.setAttribute('aria-expanded', 'true'); body.classList.add('menu-open', 'locked'); }
    else closeMenu();
  });
  $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));

  /* ---------------- scroll scenes ---------------- */
  const tl = $('.tline'), fin = $('#final');
  const navLinks = $$('.hdr__nav a'), secs = navLinks.map(a => $(a.getAttribute('href')));
  let ticking = false, heroPlaying = '';
  function onScroll() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    // hero
    if (!RM) {
      const r = hero.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const a = clamp((p - .06) / .26), rv = clamp((p - .18) / .47), b = clamp((p - .55) / .25);
      hero.style.setProperty('--p', p.toFixed(4));
      hero.style.setProperty('--a', a.toFixed(4));
      hero.style.setProperty('--r', (1 - Math.pow(1 - rv, 2)).toFixed(4));
      hero.style.setProperty('--b', b.toFixed(4));
      const inView = r.bottom > 0;
      const want = !inView ? 'none' : rv > .02 ? (rv > .97 ? 'prod' : 'both') : 'flag';
      if (want !== heroPlaying) {
        heroPlaying = want;
        if (want === 'prod' || want === 'both') play(prodVid); else prodVid.pause();
        if ((want === 'flag' || want === 'both') && gate.hidden) play(flagVid); else if (want !== 'flag' && want !== 'both') flagVid.pause();
      }
      hdr.classList.toggle('solid', r.bottom < 90);
    } else hdr.classList.toggle('solid', y > hero.offsetHeight - 90);
    // timeline
    if (tl) { const r = tl.getBoundingClientRect(); tl.style.setProperty('--tl', clamp((vh * .8 - r.top) / (r.height * .9)).toFixed(3)); }
    if (fin) { const r = fin.getBoundingClientRect(); fin.style.setProperty('--fp', clamp(1 - r.top / vh).toFixed(3)); }
    // nav
    let on = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .4) on = i; });
    navLinks.forEach((a, i) => a.classList.toggle('on', i === on));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------------- reveal + lazy media ---------------- */
  const ioR = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); ioR.unobserve(e.target); if (e.target.querySelector('[data-count]')) countUp(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  $$('.rv, .world__map, .saudi__map').forEach(el => ioR.observe(el));

  const ioV = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) play(v); else if (v.dataset.loaded) v.pause();
  }), { rootMargin: '250px 0px' });
  $$('video[data-lazy]').forEach(v => ioV.observe(v));
  if (RM) $$('video').forEach(v => { v.removeAttribute('autoplay'); v.loop = false; });

  function countUp(scope) {
    $$('[data-count]', scope).forEach(el => {
      const to = +el.dataset.count; if (RM) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 1400;
      (function f(now) { const k = clamp((now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
    });
  }

  /* ---------------- gallery ---------------- */
  const main = $('[data-gal-main]');
  $$('.gal__thumbs button').forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-selected') === 'true') return;
    $$('.gal__thumbs button').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    main.classList.add('swap');
    const img = new Image(); img.src = b.dataset.full;
    const show = () => { main.src = b.dataset.full; main.alt = b.dataset.alt; requestAnimationFrame(() => main.classList.remove('swap')); };
    (img.decode ? img.decode() : Promise.resolve()).then(() => setTimeout(show, 200), show);
  }));

  /* ---------------- lab report: show button only if the PDF exists ---------------- */
  const rep = $('[data-report]');
  if (rep && location.protocol !== 'file:') fetch(rep.getAttribute('href'), { method: 'HEAD' }).then(r => { if (r.ok && /pdf/.test(r.headers.get('content-type') || '')) rep.hidden = false; }).catch(() => {});
})();
