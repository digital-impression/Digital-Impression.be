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
    var pt = a.getAttribute('data-ptab');
    if (pt !== null) setPrice(+pt, false);
    if (href === '#afspraak' || href === '#aanvraag') el = $('#starten');
    goTo(el);
    if (history.replaceState) history.replaceState(null, '', href);
  });

  /* HERO: vier scènes */
  var stage = $('#stage');
  if (stage) (function () {
    var scenes = $$('.scn', stage), tabs = $$('.tab', stage), toast = $('#toast');
    var DUR = 7000, cur = -1, tTimers = [], visible = true, hover = false;
    var T = [
      { ic: 'cal', b: 'Nieuwe afspraak', s: 'via uw website' },
      { ic: 'tel', b: 'Inkomende oproep', s: 'via uw advertentie in Google' },
      { ic: 'heart', b: 'Nieuw bericht', s: 'via Instagram' },
      { ic: 'chk', b: 'Uw nieuwe huisstijl', s: 'klaar voor gebruik' }
    ];
    var Q = ['kapper in de buurt', 'bakker open op zondag', 'loodgieter dringend', 'restaurant met terras'], qi = 0;
    stage.style.setProperty('--dur', DUR + 'ms');
    $$('.tab', stage).forEach(function (t) { t.style.setProperty('--dur', DUR + 'ms'); });
    function later(fn, ms) { tTimers.push(setTimeout(fn, ms)); }
    function clear() { tTimers.forEach(clearTimeout); tTimers = []; }
    function type() {
      var q = $('#gsQ'); if (!q) return;
      var txt = Q[qi++ % Q.length], i = 0; q.textContent = '';
      (function step() { if (i <= txt.length) { q.textContent = txt.slice(0, i++); later(step, 55 + Math.random() * 45); } })();
    }
    function show(n) {
      if (n === cur) return;
      clear();
      scenes.forEach(function (s, i) {
        s.classList.remove('is-on');
        if (i === n) { void s.offsetWidth; s.classList.add('is-on'); }
      });
      tabs.forEach(function (t, i) {
        t.classList.toggle('is-on', i === n);
        t.classList.toggle('is-done', i < n);
        t.setAttribute('aria-selected', i === n ? 'true' : 'false');
        var bar = t.querySelector('.tab__bar i'); if (i === n && bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      });
      cur = n;
      toast.classList.remove('is-on');
      var t = T[n];
      later(function () {
        toast.querySelector('use').setAttribute('href', '#' + t.ic);
        toast.querySelector('b').textContent = t.b;
        toast.querySelector('small').textContent = t.s;
        toast.classList.add('is-on');
      }, n === 0 ? 3000 : n === 1 ? 3300 : 2700);
      if (n === 1) later(type, 600);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      var bar = t.querySelector('.tab__bar i');
      bar.addEventListener('animationend', function () { if (i === cur) show((cur + 1) % scenes.length); });
    });
    function syncPause() { stage.classList.toggle('is-paused', !visible || hover); }
    stage.addEventListener('mouseenter', function () { hover = true; syncPause(); });
    stage.addEventListener('mouseleave', function () { hover = false; syncPause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; syncPause(); }, { threshold: .15 }).observe(stage);
    d.addEventListener('visibilitychange', function () { visible = !d.hidden; syncPause(); });
    // pijltjestoetsen op de tabs
    $('.tabs', stage).addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; show(n); tabs[n].focus();
    });
    setTimeout(function () { show(0); }, RM ? 0 : 700);

  })();

  /* reveal bij scrollen, met kleine vertraging per groep */
  var rv = $$('[data-rv]');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (en) {
      var batch = en.filter(function (x) { return x.isIntersecting; });
      batch.forEach(function (x, i) { x.target.style.setProperty('--d', (i * 0.08) + 's'); x.target.classList.add('is-in'); io.unobserve(x.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('is-in'); });

  /* ontzorging: woord voor woord oplichten */
  var words = $('[data-words]');
  function splitWords(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(w)); return; }
            var s = d.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); out.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('gold')) walk(n);
        else if (n.nodeType === 1) out.push(n);
      });
    })(el);
    return out;
  }
  var wordEls = words ? splitWords(words) : [];

  /* doorstreepte lijst */
  var strikes = $$('.strike li');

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

  /* PRIJZEN: tabbladen */
  var ptabs = $$('.ptab'), ppanes = $$('.pp__p'), pind = $('.ptabs__ind'), pp = $('#pp'), pcur = 0;
  function placeInd(ind, btn, wrap) {
    if (!ind || !btn) return;
    var wr = wrap.getBoundingClientRect(), br = btn.getBoundingClientRect();
    ind.style.width = br.width + 'px';
    ind.style.transform = 'translateX(' + (br.left - wr.left) + 'px)';
    ind.style.setProperty('--it', (br.top - wr.top) + 'px');
  }
  function setPrice(n, focus) {
    if (n === pcur && !focus) { placeInd(pind, ptabs[n], ptabs[0].parentNode); return; }
    var h0 = pp.offsetHeight;
    ptabs.forEach(function (t, i) { var on = i === n; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    ppanes.forEach(function (p, i) { p.hidden = i !== n; p.classList.toggle('is-on', i === n); });
    placeInd(pind, ptabs[n], ptabs[0].parentNode);
    if (!RM) {
      var h1 = pp.offsetHeight; pp.style.height = h0 + 'px'; void pp.offsetHeight; pp.style.height = h1 + 'px';
      setTimeout(function () { pp.style.height = ''; }, 650);
    }
    pcur = n; if (focus) ptabs[n].focus();
  }
  ptabs.forEach(function (t, i) { t.addEventListener('click', function () { setPrice(i); }); });
  if (ptabs.length) ptabs[0].parentNode.addEventListener('keydown', function (e) {
    var k = e.key; if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    e.preventDefault(); setPrice((pcur + (k === 'ArrowRight' ? 1 : -1) + ptabs.length) % ptabs.length, true);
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
    if (!gsap || !ST || RM) {
      wordEls.forEach(function (w) { w.classList.add('on'); });
      strikes.forEach(function (li) { li.classList.add('is-x'); });
      return;
    }
    gsap.registerPlugin(ST);

    if (wordEls.length) ST.create({
      trigger: words, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: function (s) { var n = Math.round(s.progress * wordEls.length); wordEls.forEach(function (w, i) { w.classList.toggle('on', i < n); }); }
    });
    strikes.forEach(function (li, i) {
      ST.create({ trigger: li, start: 'top 78%', onEnter: function () { setTimeout(function () { li.classList.add('is-x'); }, i * 90); } });
    });

    // hero: zachte parallax bij wegscrollen
    gsap.to('.hero__txt', { yPercent: -14, opacity: .25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.stage', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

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
    placeInd(pind, ptabs[pcur], ptabs[0] && ptabs[0].parentNode);
    // binnenkomen via #afspraak of #aanvraag
    var h = location.hash;
    if (h === '#aanvraag') setMode(1, true);
    if (h === '#afspraak' || h === '#aanvraag') setTimeout(function () { goTo('#starten'); }, 300);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { placeInd(pind, ptabs[pcur], ptabs[0].parentNode); }, 120); });
})();
