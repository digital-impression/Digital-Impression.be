/* Digital Impression · homepage */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* laden */
  function loaded() { html.classList.add('is-loaded'); }
  if (d.fonts && d.fonts.ready) { Promise.race([d.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]).then(function () { requestAnimationFrame(loaded); }); }
  else setTimeout(loaded, 100);

  /* smooth scroll */
  var lenis = null;
  function initScroll() {
    if (!RM && window.Lenis) {
      lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
      }
    }
  }
  function goTo(target) {
    var el = typeof target === 'string' ? d.querySelector(target) : target;
    if (!el) return;
    var off = -Math.max(76, parseInt(getComputedStyle(html).getPropertyValue('--nav-h')) || 76) - 16;
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset + off, behavior: RM ? 'auto' : 'smooth' });
  }
  window.DI = { goTo: goTo };

  /* nav */
  var nav = $('#nav'), menuBtn = $('.nav__menu');
  var lastY = 0;
  function onScroll() {
    var y = window.pageYOffset;
    nav.classList.toggle('is-scrolled', y > 24);
    if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', y > 600 && y > lastY + 4);
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function closeMenu() { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var o = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', o); menuBtn.setAttribute('aria-expanded', String(o));
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ankers: soepel scrollen, en meteen het juiste tabblad kiezen */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#') return;
    var el = d.querySelector(href);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    var go = a.getAttribute('data-go');
    if (go) setMode(go === 'voorbeeld' ? 1 : 0, true);
    if (href === '#afspraak' || href === '#aanvraag') el = $('#starten');
    goTo(el);
    if (history.replaceState) history.replaceState(null, '', href);
  });

  /* HERO: kolommen staan stil uit beeld of na een klik op pauze */
  var heroEl = $('.hero');
  if (heroEl) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { heroEl.classList.toggle('is-off', !en[0].isIntersecting); }).observe(heroEl);
    var wp = $('#wallPause');
    if (wp) wp.addEventListener('click', function () {
      var on = wp.getAttribute('aria-pressed') !== 'true';
      wp.setAttribute('aria-pressed', String(on));
      wp.setAttribute('aria-label', on ? 'Beweging hervatten' : 'Beweging pauzeren');
      heroEl.classList.toggle('is-still', on);
    });
  }

  /* ontzorging: de sectie blijft staan, scrollen drijft de overgang van oud naar nieuw */
  var care = $('#ontzorging');
  if (care) (function () {
    var steps = $$('.cs__s', care), cur = -1, raf2 = 0, mq = window.matchMedia('(min-width: 861px)');
    function seg(p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }
    function setStep(n) {
      if (n === cur) return; cur = n;
      steps.forEach(function (st, i) { st.classList.toggle('is-on', i === n); });
    }
    function update() {
      raf2 = 0;
      if (!care.classList.contains('is-live')) return;
      var r = care.getBoundingClientRect(), total = care.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      care.style.setProperty('--p', p.toFixed(4));
      care.style.setProperty('--a', seg(p, .12, .38).toFixed(4));
      care.style.setProperty('--b', seg(p, .48, .64).toFixed(4));
      care.style.setProperty('--c', seg(p, .74, .9).toFixed(4));
      setStep(p < .22 ? 0 : p < .46 ? 1 : p < .7 ? 2 : 3);
    }
    function onScroll2() { if (!raf2) raf2 = requestAnimationFrame(update); }
    function mode() {
      var live = mq.matches && !RM;
      care.classList.toggle('is-live', live);
      if (!live) { care.style.setProperty('--a', '1'); care.style.setProperty('--b', '1'); care.style.setProperty('--c', '1'); care.style.setProperty('--p', '1'); steps.forEach(function (st) { st.classList.add('is-on'); }); cur = -1; }
      else { steps.forEach(function (st) { st.classList.remove('is-on'); }); cur = -1; update(); }
    }
    window.addEventListener('scroll', onScroll2, { passive: true });
    window.addEventListener('resize', onScroll2);
    if (mq.addEventListener) mq.addEventListener('change', mode);
    mode();
  })();

  /* STARTEN: gesprek of voorbeeld */
  var modes = $$('.mode__b'), panes = $$('.pane'), modeWrap = $('.mode'), panesWrap = $('#panes'), mcur = 0;
  function setMode(n, quiet) {
    if (n === mcur) return;
    var h0 = panesWrap.offsetHeight;
    modes.forEach(function (b, i) { var on = i === n; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    panes.forEach(function (p, i) { p.hidden = i !== n; p.classList.toggle('is-on', i === n); });
    modeWrap.classList.toggle('is-2', n === 1);
    if (!RM) {
      var h1 = panesWrap.offsetHeight; panesWrap.style.height = h0 + 'px'; void panesWrap.offsetHeight; panesWrap.style.height = h1 + 'px';
      setTimeout(function () { panesWrap.style.height = ''; }, 650);
    }
    mcur = n;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  window.DI.setMode = setMode;
  modes.forEach(function (b, i) { b.addEventListener('click', function () { setMode(i); }); });
  if (modeWrap) modeWrap.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var n = mcur ? 0 : 1; setMode(n); modes[n].focus();
  });

  /* vragen: zacht open en dicht */
  $$('.q').forEach(function (q) {
    var s = q.querySelector('summary'), a = q.querySelector('.q__a');
    s.addEventListener('click', function (e) {
      if (RM) return;
      e.preventDefault();
      if (q.dataset.busy) return; q.dataset.busy = 1;
      if (q.open) {
        a.style.height = a.offsetHeight + 'px'; void a.offsetHeight;
        a.style.transition = 'height .5s cubic-bezier(.22,.8,.24,1),opacity .4s'; a.style.height = '0px'; a.style.opacity = '0';
        setTimeout(function () { q.open = false; a.removeAttribute('style'); delete q.dataset.busy; }, 500);
      } else {
        q.open = true; var h = a.offsetHeight; a.style.height = '0px'; a.style.opacity = '0'; void a.offsetHeight;
        a.style.transition = 'height .6s cubic-bezier(.22,.8,.24,1),opacity .6s'; a.style.height = h + 'px'; a.style.opacity = '1';
        setTimeout(function () { a.removeAttribute('style'); delete q.dataset.busy; }, 600);
      }
    });
  });

  /* gratis voorbeeld: formulier */
  var vf = $('#vf');
  if (vf) vf.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = vf.querySelector('.form__err'), btn = vf.querySelector('button[type=submit]'), bad = null;
    $$('.fld', vf).forEach(function (f) { f.classList.remove('is-bad'); });
    $$('input[required]', vf).forEach(function (i) {
      var ok = i.value.trim() && (i.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()));
      if (!ok) { i.closest('.fld').classList.add('is-bad'); bad = bad || i; }
    });
    if (bad) { err.textContent = 'Vul uw naam, een geldig e-mailadres en uw zaak in.'; err.hidden = false; bad.focus(); return; }
    err.hidden = true; btn.classList.add('is-busy');
    fetch(vf.action, { method: 'POST', body: new FormData(vf), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; })
      .then(function () {
        var n = (vf.naam.value.trim().split(' ')[0] || '');
        var ok = vf.parentNode.querySelector('.vf__ok'); ok.querySelector('.vf__n').textContent = n ? ', ' + n : '';
        vf.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
      })
      .catch(function () { err.innerHTML = 'Dat lukte niet. Probeer het opnieuw, of bel ons op <a href="tel:+32496251445">0496 25 14 45</a>.'; err.hidden = false; })
      .then(function () { btn.classList.remove('is-busy'); });
  });

  /* GSAP: scrollgedreven stukken */
  function initGsap() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || RM) return;
    gsap.registerPlugin(ST);

    // hero: zachte parallax bij wegscrollen
    window.addEventListener('load', function () { ST.refresh(); });
  }

  function boot() {
    initScroll(); initGsap();
    // binnenkomen via #afspraak of #aanvraag
    var h = location.hash;
    if (h === '#aanvraag') setMode(1, true);
    if (h === '#afspraak' || h === '#aanvraag') setTimeout(function () { goTo('#starten'); }, 300);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
