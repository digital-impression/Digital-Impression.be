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

  /* HERO: wand volgt de muis lichtjes, en staat stil als hij uit beeld is */
  var heroEl = $('.hero'), wallM = $('#wallM');
  if (heroEl && wallM) {
    if (FINE && !RM) heroEl.addEventListener('mousemove', function (e) {
      var x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
      wallM.style.transform = 'translate(' + (-x * 24).toFixed(1) + 'px,' + (-y * 16).toFixed(1) + 'px)';
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { heroEl.classList.toggle('is-off', !en[0].isIntersecting); }).observe(heroEl);
    var wp = $('#wallPause');
    if (wp) wp.addEventListener('click', function () {
      var on = wp.getAttribute('aria-pressed') !== 'true';
      wp.setAttribute('aria-pressed', String(on));
      wp.setAttribute('aria-label', on ? 'Beweging achtergrond hervatten' : 'Beweging achtergrond pauzeren');
      heroEl.classList.toggle('is-still', on);
    });
  }

  /* ontzorging: de stap in het midden van het scherm is actief, het beeld volgt */
  var pc = $('#pc');
  if (pc) (function () {
    var steps = $$('.pc__s', pc), ims = $$('.pc__im', pc), cur = 0;
    function set(n) {
      if (n === cur) return; cur = n;
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i === n); });
      ims.forEach(function (im, i) { im.classList.toggle('is-on', i === n); });
    }
    if ('IntersectionObserver' in window) {
      var io2 = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) set(+x.target.getAttribute('data-i')); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (st) { io2.observe(st); });
    }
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
