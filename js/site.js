// Irie Energy site behaviour. Scroll-linked drift runs as CSS scroll-driven animations where the browser has them
// (smooth on iPhone); this file adds a script fallback, the entrances, the tabs and the menu.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = 'cubic-bezier(.44,0,.56,1)';
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  // smooth scroll on desktop only (reference: Lenis, duration 1.5); phones keep their own scrolling
  let lenis = null;
  if (fine && window.Lenis) { try { lenis = new Lenis({ duration: 1.5 }); } catch (e) {} }
  if (lenis) { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }

  // header: clear over the hero photo, frosted once the page has moved
  const hd = $('.hd');
  const onScroll = () => hd.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => { const o = document.body.classList.toggle('mo'); burger.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); });
  $$('.menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('mo')));

  // entrances (Web Animations, so a dropped class transition can never leave content hidden)
  const rise = (el, y, delay = 0, dur = 600) => { el.style.opacity = 1; el.animate([{ opacity: .001, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'translateY(0)' }], { duration: dur, delay, easing: EASE, fill: 'backwards' }); };
  const letters = w => $$('span', w).forEach((s, i) => rise(s, 120, i * 75));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target;
    if (el.classList.contains('word')) return letters(el);
    rise(el, +(el.dataset.a || 50), (+el.dataset.d || 0) * 1000);
  }), { threshold: .15 });
  $$('[data-a]').forEach(el => { if (!el.closest('.hero')) io.observe(el); });
  $$('.ft .word').forEach(w => { $$('span', w).forEach(s => s.style.opacity = 0); io.observe(w); });

  // trust section: the photo settles once when the section reaches the middle of the screen
  const val = $('.val');
  if (val) {
    let st = 0;
    const tick = () => { const r = val.getBoundingClientRect(), line = innerHeight * .5;
      if (st === 0 && r.top < line) { st = 1; val.classList.add('on'); }
      if (st === 1) removeEventListener('scroll', tick); };
    addEventListener('scroll', tick, { passive: true }); tick();
  }

  // service tabs: one photo at a time, 6s each with a progress line; only runs while on screen
  const tabs = $$('.tab');
  if (tabs.length) {
    const imgs = $$('.tabimg img'), chips = $$('.chips'), gos = $$('.tabgo'), desc = $('.tabdesc');
    let cur = 0, timer = 0, seen = false;
    const set = (i, run = true) => {
      cur = i; clearTimeout(timer);
      tabs.forEach((t, k) => { t.classList.remove('run'); t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i); });
      [imgs, chips, gos].forEach(g => g.forEach((el, k) => el.classList.toggle('on', k === i)));
      if (desc) desc.textContent = tabs[i].querySelector('span').textContent;
      if (run && seen) { void tabs[i].offsetWidth; tabs[i].classList.add('run'); timer = setTimeout(() => set((cur + 1) % tabs.length), 6000); }
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => set(i)));
    new IntersectionObserver(es => { seen = es[0].isIntersecting; set(cur, seen); }, { threshold: .25 }).observe($('.tabs'));
    set(0, false);
  }

  // reviews frame: the bars grow once
  const frame = $('.frame');
  if (frame) new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect();
    $$('.blk', frame).forEach((b, i) => b.animate([{ transform: 'scaleY(.35)', opacity: .001 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 700, delay: i * 90, easing: 'cubic-bezier(.25,1,.5,1)', fill: 'backwards' })); }, { threshold: .3 }).observe(frame);

  // script fallback for browsers without scroll-driven animations (same maths as the reference)
  if (!CSS.supports('animation-timeline: view()')) {
    const hero = $('.hero'), px = $$('.px').map(el => ({ el, inner: el.firstElementChild })), awTop = $$('.aw-top > *');
    const frameFn = () => {
      const y = scrollY, vh = innerHeight;
      if (hero && y < vh * 1.2) hero.style.transform = `translateY(${(y * .5).toFixed(1)}px)`;
      for (const p of px) { const r = p.el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) continue;
        const prog = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))); p.inner.style.transform = `translateY(${((prog - .5) * .5 * r.height).toFixed(1)}px)`; }
      if (awTop.length && innerWidth >= 810) { const r = awTop[0].parentElement.getBoundingClientRect(); const prog = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))); awTop.forEach(el => el.style.transform = `translateY(${(prog * 140).toFixed(1)}px)`); }
    };
    let queued = false; addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; frameFn(); }); }, { passive: true }); frameFn();
  }

  // prefetch a page when the pointer or finger reaches its link
  const done = new Set();
  const pre = e => { const a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a || done.has(a.href) || a.href === location.href) return; done.add(a.href);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l); };
  addEventListener('pointerover', pre, { passive: true }); addEventListener('touchstart', pre, { passive: true });
})();
