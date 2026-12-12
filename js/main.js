(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const hasG = !!(G && ST);
  if (hasG) G.registerPlugin(ST);
  const MOTION = '(prefers-reduced-motion: no-preference)';
  const LIVE_Q = '(min-width: 901px) and (min-height: 560px) and ' + MOTION;
  const liveNow = () => window.matchMedia(LIVE_Q).matches;

  /* ---------- koppen: woorden in een masker (schuiven omhoog uit een clip) ---------- */
  const maskSplit = (el) => {
    let i = 0;
    const wrap = (node) => { const m = document.createElement('span'); m.className = 'wm'; const w = document.createElement('span'); w.className = 'wi'; w.style.setProperty('--i', i++); m.appendChild(w); w.appendChild(node); return m; };
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r]+)/).forEach((p) => {
            if (!p) return;
            if (/^[ \t\n\r]+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            frag.appendChild(wrap(document.createTextNode(p)));
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.classList.contains('hpill')) {
          const ph = document.createComment('');
          n.replaceWith(ph); ph.replaceWith(wrap(n));
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  };
  $$('[data-mask]').forEach(maskSplit);

  /* koppen die oplichten tijdens het scrollen */
  $$('[data-light]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, k) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s); if (k < words.length - 1) el.appendChild(document.createTextNode(' ')); });
  });

  /* ---------- nav ---------- */
  const nav = $('#nav');
  const onNav = () => nav.classList.toggle('is-s', window.scrollY > 16);
  window.addEventListener('scroll', onNav, { passive: true });
  onNav();

  /* ---------- de beeldpil in de hero-kop ---------- */
  const pillImgs = $$('.hpill img');
  if (pillImgs.length > 1 && !reduce) {
    let pi = 0;
    setInterval(() => { pillImgs[pi].classList.remove('is-on'); pi = (pi + 1) % pillImgs.length; pillImgs[pi].classList.add('is-on'); }, 2200);
  }

  /* ---------- hero: de onderdelen komen rustig na elkaar binnen ---------- */
  let introDone = Promise.resolve();
  const startIntro = () => {
    if (!hasG || reduce || window.scrollY > 40) { root.classList.add('ready'); return; }
    introDone = new Promise((res) => {
      let begun = false;
      const begin = () => {
        if (begun) return; begun = true;
        const hero = $('#hero');
        const status = $('.status.hero__fade', hero), rest = [$('.hero__sub', hero), $('.duo', hero), $('.hero__cta', hero)].filter(Boolean);
        if (status) G.set(status, { opacity: 0, y: 10 });
        G.set(rest, { opacity: 0, y: 16 });
        root.classList.add('has-intro', 'ready');
        const tl = G.timeline({ delay: 0.2, onComplete: () => { G.set([status, ...rest].filter(Boolean), { clearProps: 'all' }); res(); } });
        /* scrolt iemand al tijdens de intro, dan springt de intro meteen naar het einde */
        const skip = (e) => {
          if (e && e.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'End', 'Home', ' '].includes(e.key)) return;
          if (tl.progress() < 1) tl.progress(1);
          ['wheel', 'touchstart', 'keydown', 'scroll'].forEach((t) => window.removeEventListener(t, skip));
        };
        ['wheel', 'touchstart', 'keydown', 'scroll'].forEach((t) => window.addEventListener(t, skip, { passive: true }));
        if (status) tl.to(status, { opacity: 1, y: 0, duration: 0.7, ease: 'sine.out' }, 0.1);
        tl.to(rest, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out', stagger: 0.16 }, 0.7);
      };
      /* de intro begint pas zodra de loader weg is */
      if (root.classList.contains('is-loaded')) begin();
      else { const iv = setInterval(() => { if (root.classList.contains('is-loaded')) { clearInterval(iv); begin(); } }, 50); setTimeout(() => { clearInterval(iv); begin(); }, 4200); }
    });
  };
  if (!hasG) root.classList.add('no-g');

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (hasG && !reduce && window.Lenis && window.matchMedia('(pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: 0.16, wheelMultiplier: 1 });
    window.__lenis = lenis;
    lenis.on('scroll', ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  const goTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -78, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      goTo(id === '#aanvraag' ? $('#formcard') : t);
      history.replaceState(null, '', id);
    });
  });

  /* ---------- desktop: de laptop bij Webdesign komt met een fade binnen ---------- */
  const deck = $('#deck');
  const buildLive = () => {
    root.classList.add('is-live', 'is-built');
    deck.dataset.run = '1';
    const deckST = G.fromTo(deck, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: deck, start: 'top 84%' } });
    return () => {
      root.classList.remove('is-live', 'is-built');
      if (deckST) { deckST.scrollTrigger && deckST.scrollTrigger.kill(); deckST.kill(); G.set(deck, { clearProps: 'all' }); }
    };
  };

  /* Laptop en gsm wisselen om de beurt van case (Webdesign) en van advertentie (Google Ads) */
  const CASES = [
    { q: 'kinesist diepenbeek', f: 'C', u: 'credorehabandperformance.com', t: 'Credo Rehab & Performance | Kom sterker terug', d: 'Revalidatie en personal training in Diepenbeek. Boek online je afspraak.' },
    { q: 'carwash sint-niklaas', f: 'C', u: 'carwashvdb.be', t: 'Carwash VDB | Wasstraat en detailing in Sint-Niklaas', d: 'Snel door de wasstraat of een volledige detailing. Bekijk de abonnementen.' },
    { q: 'zanger voor feest', f: 'F', u: 'fadimofficial.be', t: 'Fadim | Schlager en levenslied voor uw feest', d: 'Boek Fadim voor elk feest. Bekijk de agenda en vraag uw datum aan.' },
  ];
  const cycle = (fig, every, onStep) => {
    if (!fig) return;
    let k = 0, t = 0, seen = false;
    const tick = () => { if (!seen || fig.dataset.run === '0' || document.hidden) return; k = (k + 1) % 3; onStep(k); };
    const start = () => { if (!t) t = setInterval(tick, every); };
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) start(); }), { threshold: 0.35 }).observe(fig);
    else { seen = true; start(); }
  };
  const setOn = (fig, k) => $$('[data-k]', fig).forEach((el) => el.classList.toggle('is-on', +el.dataset.k === k));
  /* de laptop in Webdesign speelt de boekingsdemo (js/demo.js) */
  const srch = $('figure.srch');
  if (srch) {
    const serps = $$('.gs, .gs-box', srch);
    let typing = 0;
    const show = (k) => {
      const c = CASES[k];
      serps.forEach((g) => g.classList.add('is-out'));
      clearInterval(typing);
      setTimeout(() => {
        serps.forEach((g) => { $('.gs__f', g).textContent = c.f; $('.gs__u', g).textContent = c.u; $('.gs__t', g).textContent = c.t; $('.gs__d', g).textContent = c.d; $('.gs__q', g).textContent = ''; });
        let n = 0;
        typing = setInterval(() => {
          n++; serps.forEach((g) => { $('.gs__q', g).textContent = c.q.slice(0, n); });
          if (n >= c.q.length) { clearInterval(typing); setTimeout(() => serps.forEach((g) => g.classList.remove('is-out')), 220); }
        }, reduce ? 0 : 55);
      }, 520);
    };
    cycle(srch, 4600, show);
  }

  /* ---------- reveals ---------- */
  const heads = $$('[data-mask]:not([data-mask="load"])');
  $$('.pts li, .open__cta, .open .lead, .wprice, .uspq, .plan, .aft, .ads2, .price__end, .q, .faq__alt, .ask__p, .ask__alt, .formcard').forEach((el) => el.classList.add('mrv'));
  const rv = $$('.mrv');
  if ('IntersectionObserver' in window && !reduce && hasG) {
    const ioH = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); ioH.unobserve(e.target); } }), { threshold: 0.3 });
    heads.forEach((h) => ioH.observe(h));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach((el) => io.observe(el));
  } else { heads.forEach((h) => h.classList.add('is-in')); rv.forEach((el) => el.classList.add('is-in')); root.classList.add('ready'); }

  if (hasG && !reduce) {
    /* zet de definitieve desktop-opbouw meteen klaar, zodat er na de intro niets meer verspringt */
    if (liveNow()) root.classList.add('is-live');
    startIntro();
    const mm = G.matchMedia();
    const later = (fn) => (ctx) => { let undo = null, alive = true; introDone.then(() => { if (!alive) return; ctx.add(() => { undo = fn(); }); ST.refresh(); }); return () => { alive = false; if (typeof undo === 'function') undo(); }; };
    mm.add(LIVE_Q, later(buildLive));
  } else root.classList.add('ready');

  /* ---------- prijzen: tellen op bij het eerste zicht ---------- */
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const countUp = (el) => {
    const to = +el.dataset.n, t0 = performance.now(), dur = 1100;
    const step = (t) => { const k = clamp((t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(to * e)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !reduce) {
    const ioN = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); ioN.unobserve(e.target); } }), { threshold: 0.6 });
    $$('.num').forEach((n) => ioN.observe(n));
  }

  /* ---------- prijzen: Webdesign / Google Ads ---------- */
  const seg = $('.seg'), segB = $$('.seg__b'), cta = $('#priceCta');
  const show = (i, focus) => {
    const cur = $('.pp__p.is-on');
    const next = $('#' + segB[i].getAttribute('aria-controls'));
    if (cur === next) return;
    seg.dataset.on = i;
    const sec = $('#prijzen'); if (sec) sec.dataset.tab = i;
    segB.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    if (focus) segB[i].focus();
    if (cta) {
      /* webdesign: eerst een voorbeeld zien. google ads: prijs op maat, dus eerst praten */
      cta.dataset.want = i ? 'Voorbeeldcampagne' : 'Voorbeeldwebsite';
      cta.querySelector('span').textContent = i ? 'Plan een gesprek' : 'Gratis voorbeeld';
      cta.setAttribute('href', i ? 'https://cal.com/digitalimpression/kennismaking' : '#aanvraag');
      if (i) { cta.target = '_blank'; cta.rel = 'noopener'; } else { cta.removeAttribute('target'); cta.removeAttribute('rel'); }
      const sure = cta.parentElement.querySelector('.sure'); if (sure) sure.textContent = i ? 'Vrijblijvend.' : 'Geen voorschot.';
    }
    const swap = () => {
      cur.classList.remove('is-on', 'is-leave', 'is-enter');
      next.classList.add('is-on', 'is-enter');
      $$('.num', next).forEach((n) => { if (!reduce) countUp(n); });
      setTimeout(() => next.classList.remove('is-enter'), 1300);
      if (hasG) ST.refresh();
    };
    if (reduce) swap(); else { cur.classList.add('is-leave'); setTimeout(swap, 260); }
  };
  $$('[data-tab]').forEach((a) => a.addEventListener('click', () => show(+a.dataset.tab)));
  segB.forEach((b, i) => {
    b.addEventListener('click', () => show(i));
    b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { show(i ? 0 : 1, true); e.preventDefault(); } });
  });


  /* ---------- vragen: zacht open en dicht ---------- */
  $$('.q').forEach((d) => {
    const sum = $('summary', d), body = $('p', d);
    sum.addEventListener('click', (e) => {
      if (reduce || !body.animate) return;
      e.preventDefault();
      if (d.open) {
        const h = body.offsetHeight;
        body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { d.open = false; };
        d.classList.remove('is-open');
      } else {
        d.open = true; d.classList.add('is-open');
        const h = body.offsetHeight;
        body.animate([{ height: '0px', opacity: 0, transform: 'translateY(-6px)' }, { height: h + 'px', opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,.8,.24,1)' });
      }
    });
  });

  /* ---------- keuze in het formulier ---------- */
  const form = $('#form'), pick = $('.pick', form);
  const syncPick = () => { const i = $$('input[name="wat"]', form).findIndex((r) => r.checked); pick.dataset.i = Math.max(0, i); };
  $$('input[name="wat"]', form).forEach((r) => r.addEventListener('change', syncPick));
  syncPick();
  $$('[data-want]').forEach((a) => a.addEventListener('click', () => {
    const r = form.querySelector('input[name="wat"][value="' + a.dataset.want + '"]');
    if (r) { r.checked = true; syncPick(); }
  }));

  /* ---------- aanvraag ---------- */
  const err = $('.form__err', form);
  const btn = $('button[type="submit"]', form);
  const thanks = $('.thanks');
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  $$('input', form).forEach((i) => i.addEventListener('input', () => i.closest('.fld') && i.closest('.fld').classList.remove('is-bad')));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const d = Object.fromEntries(new FormData(form).entries());
    const bad = [];
    if (!d.naam || !d.naam.trim()) bad.push('f-naam');
    if (!emailOk((d.email || '').trim())) bad.push('f-email');
    if (!d.website || !d.website.trim()) bad.push('f-web');
    if (bad.length) {
      bad.forEach((id) => $('#' + id).closest('.fld').classList.add('is-bad'));
      err.textContent = bad.includes('f-email') && bad.length === 1 ? 'Kijkt u uw e-mailadres nog even na?' : 'Vult u de gemarkeerde velden nog even in?';
      err.hidden = false;
      $('#' + bad[0]).focus();
      return;
    }
    btn.classList.add('is-busy');
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
      if (!res.ok) throw new Error('fout');
      $('.thanks__n', thanks).textContent = d.naam.trim() ? ', ' + d.naam.trim().split(' ')[0] : '';
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus({ preventScroll: true });
      if (hasG) ST.refresh();
    } catch (x) {
      err.textContent = 'Er ging iets mis bij het versturen. Probeer het opnieuw of bel ons op 0496 25 14 45.';
      err.hidden = false;
    } finally {
      btn.classList.remove('is-busy');
    }
  });
})();
