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

  /* HERO: vier panelen, één per dienst */
  var pansEl = $('#pans');
  if (pansEl) (function () {
    var pans = $$('.pan', pansEl), DUR = 7000, cur = 0, visible = true, hover = false;
    var Q = ['kapper in de buurt', 'bakker open op zondag', 'loodgieter dringend', 'restaurant met terras'], qi = 0, tT = [];
    pansEl.style.setProperty('--dur', DUR + 'ms');
    function type(on) {
      var q = $('#gsQ'); if (!q) return;
      tT.forEach(clearTimeout); tT = [];
      var txt = Q[qi++ % Q.length];
      if (!on || RM) { q.textContent = txt; return; }
      var i = 0; q.textContent = '';
      (function step() { if (i <= txt.length) { q.textContent = txt.slice(0, i++); tT.push(setTimeout(step, 55 + Math.random() * 45)); } })();
    }
    function show(n, first) {
      pans.forEach(function (p, i) {
        var on = i === n, scn = $('.scn', p), hit = $('.pan__hit', p), bar = $('.pan__bar i', p);
        p.classList.toggle('is-on', on);
        hit.setAttribute('aria-selected', on ? 'true' : 'false'); hit.tabIndex = on ? 0 : -1;
        if (on) {
          scn.classList.remove('is-rest', 'is-on'); void scn.offsetWidth; scn.classList.add('is-on');
          bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
        } else if (!first || i !== cur) { scn.classList.remove('is-on'); scn.classList.add('is-rest'); }
      });
      if (pans[n].classList.contains('pan--ads')) setTimeout(function () { type(true); }, 600); else type(false);
      cur = n;
    }
    pans.forEach(function (p, i) {
      $('.pan__hit', p).addEventListener('click', function () { show(i); });
      $('.pan__bar i', p).addEventListener('animationend', function () { if (i === cur) show((cur + 1) % pans.length); });
    });
    pansEl.addEventListener('keydown', function (e) {
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0 || !e.target.classList.contains('pan__hit')) return;
      e.preventDefault();
      var n = (cur + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + pans.length) % pans.length;
      show(n); $('.pan__hit', pans[n]).focus();
    });
    function sync() { pansEl.classList.toggle('is-paused', !visible || hover); }
    if (FINE) { pansEl.addEventListener('mouseenter', function () { hover = true; sync(); }); pansEl.addEventListener('mouseleave', function () { hover = false; sync(); }); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }, { threshold: .2 }).observe(pansEl);
    d.addEventListener('visibilitychange', function () { visible = !d.hidden; sync(); });
    type(false);
    setTimeout(function () { show(0, true); }, RM ? 0 : 600);
  })();

  /* HERO: wand volgt de muis lichtjes, en staat stil als hij uit beeld is */
  var heroEl = $('.hero'), wallM = $('#wallM');
  if (heroEl && wallM) {
    if (FINE && !RM) heroEl.addEventListener('mousemove', function (e) {
      var x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
      wallM.style.transform = 'translate(' + (-x * 36).toFixed(1) + 'px,' + (-y * 24).toFixed(1) + 'px)';
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { heroEl.classList.toggle('is-off', !en[0].isIntersecting); }).observe(heroEl);
  }

  /* reveal bij scrollen, met kleine vertraging per groep */
  var rv = $$('[data-rv]');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (en) {
      var batch = en.filter(function (x) { return x.isIntersecting; });
      batch.forEach(function (x, i) { x.target.style.setProperty('--d', (i * 0.08) + 's'); x.target.classList.add('is-in'); io.unobserve(x.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('is-in'); });

  /* ontzorging: het gesprek speelt af als het in beeld komt */
  var chat = $('#chat');
  if (chat) (function () {
    var list = $('#chatList'), msgs = $$('.msg', list), typing = $('.typing', list), started = false;
    function flip(fn) {
      var h0 = list.offsetHeight; fn(); var dh = list.offsetHeight - h0;
      if (RM || !dh) return;
      list.style.transition = 'none'; list.style.transform = 'translateY(' + dh + 'px)'; void list.offsetHeight;
      list.style.transition = 'transform .55s cubic-bezier(.22,.8,.24,1)'; list.style.transform = '';
    }
    function showMsg(m) { flip(function () { m.classList.add('is-show'); }); requestAnimationFrame(function () { m.classList.add('is-in'); }); }
    function run() {
      if (started) return; started = true;
      if (RM) { msgs.forEach(function (m) { m.classList.add('is-show', 'is-in'); }); return; }
      var t = 300;
      msgs.forEach(function (m) {
        var di = m.classList.contains('msg--di');
        if (di) {
          setTimeout(function () { flip(function () { typing.classList.add('is-on'); }); }, t);
          t += 1300;
          setTimeout(function () { flip(function () { typing.classList.remove('is-on'); }); showMsg(m); }, t);
        } else setTimeout(function () { showMsg(m); }, t);
        t += di ? 1200 : 1000;
      });
    }
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); cio.disconnect(); } }, { threshold: .45 });
      cio.observe(chat);
    } else run();
  })();

  /* spotlight */
  if (FINE) d.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.spot'); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* magnetische knoppen */
  if (FINE && !RM) $$('.mag').forEach(function (b) {
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px)';
    });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });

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
    gsap.to('.hero__in', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true } });
    gsap.to('.wall', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // werk: horizontaal schuiven op grote schermen
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1025px)', function () {
      var work = $('.work'), track = $('#workTrack');
      work.classList.add('is-pinned');
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle($('.work__vp')).paddingLeft) + 40); };
      var tw = gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: work, start: 'top top', end: function () { return '+=' + dist(); }, pin: '.work__pin', scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.utils.toArray('.wk').forEach(function (wk) {
        gsap.fromTo(wk.querySelector('img'), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: wk, containerAnimation: tw, start: 'left right', end: 'center center', scrub: true } });
      });
      return function () { work.classList.remove('is-pinned'); gsap.set(track, { x: 0 }); };
    });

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
