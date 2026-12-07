/* Digital Impression · prijzen samenstellen */
(function () {
  'use strict';
  var d = document, mk = d.getElementById('mk');
  if (!mk) return;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  var list = $('#tkList'), elOnce = $('#tkOnce'), elMonth = $('#tkMonth'), fOnce = $('#tkOnceFrom'), fMonth = $('#tkMonthFrom'), note = $('#tkNote');
  var bar = $('#tkBar'), bOnce = $('#tbOnce'), bMonth = $('#tbMonth');
  var shown = { once: 0, month: 0 }, raf = 0, prevKeys = {};

  function money(n) {
    var r = Math.round(n * 100) / 100, whole = r % 1 === 0;
    return r.toLocaleString('nl-BE', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }
  function num(el, k) { var v = el.getAttribute('data-' + k); return v ? parseFloat(v) : 0; }
  function checked(name) { return $('input[name="' + name + '"]:checked', mk); }

  function collect() {
    var lines = [], once = 0, month = 0, fromO = false, fromM = false, over = [];
    function add(key, name, sub, o, m, from) {
      lines.push({ key: key, name: name, sub: sub, o: o, m: m, from: from });
      once += o; month += m;
      if (from && o) fromO = true;
      if (from && m) fromM = true;
    }
    var web = checked('web');
    if (web && web.value !== '0') {
      add('web-' + web.value, web.getAttribute('data-label'), '', num(web, 'once'), 0, web.hasAttribute('data-from'));
      var care = checked('care');
      if (care && num(care, 'month')) add('care', care.getAttribute('data-label'), 'hosting, domein en wijzigingen', 0, num(care, 'month'), true);
      over.push('Website');
    }
    var ads = checked('ads');
    if (ads && ads.value !== '0') {
      var k = checked('kanaal'), x = +k.value;
      add('ads-' + ads.value + '-' + k.getAttribute('data-label'), ads.getAttribute('data-label'), k.getAttribute('data-label') + ' · opstart € ' + money(99 * x), 99 * x, num(ads, 'month') * x, false);
      over.push('Adverteren');
    }
    var soc = checked('soc');
    if (soc && soc.value !== '0') { add('soc-' + soc.value, soc.getAttribute('data-label'), 'Instagram en Facebook', 0, num(soc, 'month'), false); over.push('Social media'); }
    var mail = checked('mail');
    if (mail && mail.value !== '0') { add('mail-' + mail.value, mail.getAttribute('data-label'), 'opstart € 149', 149, num(mail, 'month'), false); if (over.indexOf('Social media') < 0) over.push('Social media'); }
    var ont = $$('input[name="ont"]:checked', mk);
    ont.forEach(function (c) { add('ont-' + c.value, c.getAttribute('data-label'), '', num(c, 'once'), 0, true); });
    if (ont.length) over.push('Ontwerp');
    return { lines: lines, once: once, month: month, fromO: fromO, fromM: fromM, over: over, web: web && web.value !== '0' };
  }

  function priceTxt(l) {
    var p = [];
    if (l.o) p.push((l.from ? 'vanaf ' : '') + '€ ' + money(l.o));
    if (l.m) p.push((l.from && !l.o ? 'vanaf ' : '') + '€ ' + money(l.m) + '<small>/maand</small>');
    return p.join('<br>');
  }

  function tween(to) {
    if (RM) { shown.once = to.once; shown.month = to.month; paint(); return; }
    var from = { once: shown.once, month: shown.month }, t0 = performance.now(), D = 650;
    cancelAnimationFrame(raf);
    (function step(t) {
      var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
      shown.once = from.once + (to.once - from.once) * e;
      shown.month = from.month + (to.month - from.month) * e;
      paint(p === 1 ? to : null);
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  function paint(exact) {
    var o = exact ? exact.once : Math.round(shown.once), m = exact ? exact.month : Math.round(shown.month * 100) / 100;
    elOnce.textContent = money(o);
    elMonth.textContent = money(exact ? m : Math.round(m));
    bOnce.textContent = '€ ' + money(o);
    bMonth.textContent = '€ ' + money(exact ? m : Math.round(m));
  }

  function update(first) {
    var r = collect(), keys = {}, html = '';
    r.lines.forEach(function (l) {
      keys[l.key] = 1;
      var isNew = !first && !prevKeys[l.key];
      html += '<li class="tk__i' + (isNew ? ' is-new' : '') + '"><span><b>' + l.name + '</b>' + (l.sub ? '<small>' + l.sub + '</small>' : '') + '</span><em>' + priceTxt(l) + '</em></li>';
    });
    prevKeys = keys;
    list.innerHTML = html || '<li class="tk__empty">Kies hiernaast wat u nodig hebt.</li>';
    fOnce.hidden = !r.fromO; fMonth.hidden = !r.fromM;
    note.textContent = r.web ? 'Geen voorschot. Uw website betaalt u pas als ze online staat.' : 'U krijgt vooraf een vaste prijs, zonder verrassingen.';
    tween({ once: r.once, month: r.month });

    // beschrijving en status per rij
    $$('.row', mk).forEach(function (row) {
      var c = $('input[type=radio]:checked', row), desc = $('.row__d', row);
      var on = row.getAttribute('data-row') === 'ont' ? !!$('input:checked', row) : !!(c && c.value !== '0');
      row.classList.toggle('is-on', on);
      if (c && desc && row.getAttribute('data-row') !== 'ont') {
        var t = c.getAttribute('data-d') || 'Niet nodig? Geen probleem, elke dienst kan apart.';
        if (desc.textContent !== t) { desc.classList.remove('is-swap'); void desc.offsetWidth; desc.textContent = t; desc.classList.add('is-swap'); }
      }
    });
    $$('.sub', mk).forEach(function (s) {
      var k = s.getAttribute('data-sub'), c = checked(k);
      s.classList.toggle('is-open', !!(c && c.value !== '0'));
    });

    var parts = r.lines.map(function (l) { return l.name + (l.sub && l.key.indexOf('ads') === 0 ? ' (' + l.sub.split(' · ')[0] + ')' : ''); });
    window.DI = window.DI || {};
    window.DI.voorstel = { text: parts.join(', '), once: r.once, month: r.month, over: r.over };
  }

  // de pil die gekozen is, schuift zacht mee
  function placePills() {
    $$('.seg:not(.seg--multi)', mk).forEach(function (seg) {
      var ind = seg.querySelector('.seg__ind');
      if (!ind) { ind = d.createElement('i'); ind.className = 'seg__ind'; ind.setAttribute('aria-hidden', 'true'); seg.insertBefore(ind, seg.firstChild); }
      var c = seg.querySelector('input:checked'); if (!c) return;
      var lab = c.closest('label'), sr = seg.getBoundingClientRect(), lr = lab.getBoundingClientRect();
      ind.style.width = lr.width + 'px'; ind.style.height = lr.height + 'px';
      ind.style.transform = 'translate(' + (lr.left - sr.left) + 'px,' + (lr.top - sr.top) + 'px)';
      ind.classList.toggle('is-none', c.value === '0');
    });
  }

  mk.addEventListener('change', function () { update(); placePills(); });
  window.addEventListener('resize', function () { clearTimeout(placePills._t); placePills._t = setTimeout(placePills, 100); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(placePills);

  // knoppen elders op de pagina die een dienst voorselecteren
  d.addEventListener('click', function (e) {
    var a = e.target.closest('[data-pick]'); if (!a) return;
    var p = a.getAttribute('data-pick').split(':'), inp = $('input[name="' + p[0] + '"][value="' + p[1] + '"]', mk);
    var row = inp && inp.closest('.row');
    if (inp && !inp.checked) {
      var cur = inp.type === 'radio' ? $('input[name="' + p[0] + '"]:checked', mk) : null;
      if (!cur || cur.value === '0') { inp.checked = true; update(); placePills(); }
    }
    if (row) setTimeout(function () { row.classList.remove('is-flash'); void row.offsetWidth; row.classList.add('is-flash'); }, 1300);
  });

  // voorstel meenemen naar de afspraak
  $('#tkGo').addEventListener('click', function () {
    var v = window.DI.voorstel; if (!v) return;
    window.DI.voorstelOn = true;
    $$('#bkForm input[name=over]').forEach(function (c) { c.checked = v.over.indexOf(c.value) > -1; });
  });
  bar.querySelector('a').addEventListener('click', function () { $('#tkGo').click(); });

  // gsm: een balk met het totaal zolang u aan het kiezen bent
  if ('IntersectionObserver' in window) {
    var rowsIn = false, tkIn = false;
    var sync = function () { bar.classList.toggle('is-on', rowsIn && !tkIn); };
    new IntersectionObserver(function (en) { rowsIn = en[0].isIntersecting; sync(); }, { rootMargin: '-30% 0px -10% 0px' }).observe($('.mk__rows', mk));
    new IntersectionObserver(function (en) { tkIn = en[0].isIntersecting; sync(); }, { threshold: .25 }).observe($('.tk', mk));
  }

  update(true); placePills();
})();
