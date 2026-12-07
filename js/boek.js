/* Digital Impression · afspraak maken via cal.com, in de stijl van de site */
(function () {
  'use strict';
  var d = document;
  var bk = d.getElementById('bk');
  if (!bk) return;

  var API = 'https://api.cal.com/v2';
  var EVENT = +bk.getAttribute('data-event');
  var USER = bk.getAttribute('data-user'), SLUG = bk.getAttribute('data-slug');
  var CAL_URL = 'https://cal.com/' + USER + '/' + SLUG;
  var TZ = 'Europe/Brussels';
  var LEN = 30, MAX_AHEAD = 3;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var els = {
    month: d.getElementById('bkMonth'), days: d.getElementById('bkDays'), prev: d.getElementById('bkPrev'), next: d.getElementById('bkNext'),
    day: d.getElementById('bkDay'), slots: d.getElementById('bkSlots'), form: d.getElementById('bkForm'), back: d.getElementById('bkBack'),
    pick: d.getElementById('bkPick'), err: d.getElementById('bkErr'), go: d.getElementById('bkGo'),
    okH: d.getElementById('bkOkH'), okP: d.getElementById('bkOkP'), ics: d.getElementById('bkIcs'),
    adresW: d.getElementById('bAdresW'), panes: d.getElementById('panes')
  };
  var steps = Array.prototype.slice.call(bk.querySelectorAll('.bk__step'));

  /* datums in Brusselse tijd */
  var fDay = new Intl.DateTimeFormat('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });
  var fMonth = new Intl.DateTimeFormat('nl-BE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  var fTime = new Intl.DateTimeFormat('nl-BE', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
  var fKey = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: TZ });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(y, m, dd) { return y + '-' + pad(m + 1) + '-' + pad(dd); }
  var todayKey = fKey.format(new Date());
  var tY = +todayKey.slice(0, 4), tM = +todayKey.slice(5, 7) - 1;

  var view = { y: tY, m: tM }, cache = {}, loading = {}, selDay = null, selSlot = null, started = false, autoJumped = false;

  function monthKey(y, m) { return y + '-' + pad(m + 1); }
  function lastDay(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }
  function monthsFromNow(y, m) { return (y - tY) * 12 + (m - tM); }

  function load(y, m) {
    var mk = monthKey(y, m);
    if (cache[mk]) return Promise.resolve(cache[mk]);
    if (loading[mk]) return loading[mk];
    var start = (y === tY && m === tM) ? todayKey : key(y, m, 1);
    var end = key(y, m, lastDay(y, m));
    var url = API + '/slots?eventTypeId=' + EVENT + '&start=' + start + '&end=' + end + '&timeZone=' + encodeURIComponent(TZ);
    loading[mk] = fetch(url, { headers: { 'cal-api-version': '2024-09-04' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { cache[mk] = (j && j.data) || {}; delete loading[mk]; return cache[mk]; })
      .catch(function (e) { delete loading[mk]; throw e; });
    return loading[mk];
  }

  /* hoogte zacht laten meeschuiven bij elke stap */
  function smooth(fn) {
    var w = els.panes;
    if (RM || !w) { fn(); return; }
    var h0 = w.offsetHeight; fn(); var h1 = w.offsetHeight;
    if (h0 === h1) return;
    w.style.height = h0 + 'px'; void w.offsetHeight; w.style.height = h1 + 'px';
    clearTimeout(w._t); w._t = setTimeout(function () { w.style.height = ''; if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }, 640);
  }

  function step(n) {
    smooth(function () { steps.forEach(function (s) { s.classList.toggle('is-on', +s.getAttribute('data-step') === n); }); });
    var card = bk.closest('.start__r');
    var top = card.getBoundingClientRect().top;
    if (top < 0 && window.DI) window.DI.goTo(card);
    if (n === 2) setTimeout(function () { d.getElementById('b-naam').focus({ preventScroll: true }); }, 450);
    if (n === 3) setTimeout(function () { bk.querySelector('.bk__ok').focus({ preventScroll: true }); }, 100);
  }

  function skeleton() {
    var html = '';
    for (var i = 0; i < 35; i++) html += '<span class="day is-sk"></span>';
    els.days.innerHTML = html;
  }

  function render(data) {
    var y = view.y, m = view.m;
    els.month.textContent = fMonth.format(new Date(Date.UTC(y, m, 15)));
    els.prev.disabled = monthsFromNow(y, m) <= 0;
    els.next.disabled = monthsFromNow(y, m) >= MAX_AHEAD;
    var first = new Date(Date.UTC(y, m, 1)).getUTCDay(); // 0 = zondag
    var lead = (first + 6) % 7, n = lastDay(y, m), html = '';
    for (var i = 0; i < lead; i++) html += '<span class="day" aria-hidden="true"></span>';
    for (var dd = 1; dd <= n; dd++) {
      var k = key(y, m, dd), av = data && data[k] && data[k].length, past = k < todayKey;
      var cls = 'day' + (av && !past ? ' is-av' : '') + (k === todayKey ? ' is-today' : '') + (k === selDay ? ' is-sel' : '');
      var delay = RM ? '' : ' style="animation-delay:' + (dd * 12) + 'ms"';
      if (av && !past) {
        var lbl = fDay.format(new Date(k + 'T12:00:00Z')) + ', ' + data[k].length + (data[k].length === 1 ? ' moment vrij' : ' momenten vrij');
        html += '<button type="button" class="' + cls + ' day-in" data-k="' + k + '" aria-label="' + lbl + '" aria-pressed="' + (k === selDay) + '"' + delay + '>' + dd + '</button>';
      } else {
        html += '<span class="' + cls + ' day-in"' + delay + ' aria-hidden="true">' + dd + '</span>';
      }
    }
    els.days.innerHTML = html;
  }

  function firstFree(data) {
    var ks = Object.keys(data || {}).filter(function (k) { return k >= todayKey && data[k].length; }).sort();
    return ks[0] || null;
  }

  function showMonth(y, m, auto) {
    view.y = y; view.m = m;
    els.month.textContent = fMonth.format(new Date(Date.UTC(y, m, 15)));
    skeleton();
    load(y, m).then(function (data) {
      if (view.y !== y || view.m !== m) return;
      var ff = firstFree(data);
      // geen plaats meer deze maand? dan meteen naar de volgende
      if (!ff && auto && !autoJumped && monthsFromNow(y, m) < MAX_AHEAD) { autoJumped = true; var nm = (m + 1) % 12; showMonth(m === 11 ? y + 1 : y, nm, true); return; }
      render(data);
      if (auto && ff) pickDay(ff);
      else if (!ff) noTimes('Deze maand is alles volzet. Kijk eens bij de volgende maand.');
      // volgende maand alvast ophalen
      if (monthsFromNow(y, m) < MAX_AHEAD) load(m === 11 ? y + 1 : y, (m + 1) % 12).catch(function () {});
    }).catch(failed);
  }

  function noTimes(msg) {
    els.day.textContent = 'Kies een dag';
    els.slots.innerHTML = '<p class="bk__hint">' + msg + '</p>';
  }

  function failed() {
    els.days.innerHTML = '';
    els.day.textContent = 'De agenda laadt even niet';
    els.slots.innerHTML = '<p class="bk__hint">Probeer het zo opnieuw, of <a class="lnk" href="' + CAL_URL + '" target="_blank" rel="noopener">open de agenda<svg aria-hidden="true"><use href="#ar"/></svg></a></p>';
  }

  function pickDay(k) {
    selDay = k; selSlot = null;
    var data = cache[monthKey(view.y, view.m)] || {};
    Array.prototype.forEach.call(els.days.querySelectorAll('.day[data-k]'), function (b) {
      var on = b.getAttribute('data-k') === k; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on);
    });
    els.day.textContent = cap(fDay.format(new Date(k + 'T12:00:00Z')));
    var list = (data[k] || []), html = '';
    list.forEach(function (s, i) {
      var t = fTime.format(new Date(s.start));
      html += '<button type="button" class="slot" data-s="' + s.start + '"' + (RM ? '' : ' style="animation-delay:' + (i * 30) + 'ms"') + ' aria-label="' + t + ' uur">' + t + '</button>';
    });
    els.slots.innerHTML = html || '<p class="bk__hint">Geen momenten meer vrij op deze dag.</p>';
    els.slots.scrollTop = 0;
  }

  function pickSlot(iso) {
    selSlot = iso;
    var dt = new Date(iso);
    els.pick.innerHTML = '<svg aria-hidden="true"><use href="#cal"/></svg><span>' + cap(fDay.format(dt)) + ' om ' + fTime.format(dt) + '</span><small>' + LEN + ' minuten</small>';
    els.err.hidden = true;
    step(2);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  els.days.addEventListener('click', function (e) { var b = e.target.closest('.day[data-k]'); if (b) pickDay(b.getAttribute('data-k')); });
  els.slots.addEventListener('click', function (e) {
    var b = e.target.closest('.slot'); if (!b) return;
    Array.prototype.forEach.call(els.slots.querySelectorAll('.slot'), function (x) { x.classList.toggle('is-sel', x === b); });
    setTimeout(function () { pickSlot(b.getAttribute('data-s')); }, RM ? 0 : 180);
  });
  els.prev.addEventListener('click', function () { if (els.prev.disabled) return; var m = view.m - 1, y = view.y; if (m < 0) { m = 11; y--; } showMonth(y, m); noTimes('Kies een dag met een gouden punt.'); });
  els.next.addEventListener('click', function () { if (els.next.disabled) return; var m = view.m + 1, y = view.y; if (m > 11) { m = 0; y++; } showMonth(y, m); noTimes('Kies een dag met een gouden punt.'); });
  els.back.addEventListener('click', function () { step(1); });

  /* waar spreken we af */
  Array.prototype.forEach.call(els.form.querySelectorAll('input[name=waar]'), function (r) {
    r.addEventListener('change', function () {
      var show = els.form.waar.value === 'adres';
      smooth(function () { els.adresW.hidden = !show; });
      if (show) setTimeout(function () { d.getElementById('b-adres').focus({ preventScroll: true }); }, 200);
    });
  });

  function fallbackLink() {
    var p = new URLSearchParams();
    if (selSlot) { p.set('date', fKey.format(new Date(selSlot))); p.set('slot', new Date(selSlot).toISOString()); }
    if (els.form.naam.value.trim()) p.set('name', els.form.naam.value.trim());
    if (els.form.email.value.trim()) p.set('email', els.form.email.value.trim());
    return CAL_URL + '?' + p.toString();
  }

  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = els.form, bad = null;
    Array.prototype.forEach.call(f.querySelectorAll('.fld'), function (x) { x.classList.remove('is-bad'); });
    var naam = f.naam.value.trim(), mail = f.email.value.trim(), tel = f.tel.value.trim(), waar = f.waar.value, adres = f.adres.value.trim();
    if (!naam) bad = bad || f.naam;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) bad = bad || f.email;
    if (waar === 'adres' && adres.length < 5) bad = bad || f.adres;
    [f.naam, f.email, f.adres].forEach(function (i) { if (i === bad || (i === f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) || (i === f.naam && !naam) || (i === f.adres && waar === 'adres' && adres.length < 5)) i.closest('.fld').classList.add('is-bad'); });
    if (bad) { els.err.textContent = waar === 'adres' && adres.length < 5 && naam && /@/.test(mail) ? 'Vul het adres van uw zaak in.' : 'Vul uw naam en een geldig e-mailadres in.'; els.err.hidden = false; bad.focus(); return; }
    if (!selSlot) { step(1); return; }

    var over = Array.prototype.map.call(f.querySelectorAll('input[name=over]:checked'), function (c) { return c.value; });
    var notes = [];
    if (over.length) notes.push('Waarover: ' + over.join(', '));
    if (tel) notes.push('Telefoon: ' + tel);
    var vs = window.DI && window.DI.voorstelOn && window.DI.voorstel;
    if (vs && vs.text) notes.unshift('Voorstel van de site: ' + vs.text + ' (eenmalig € ' + vs.once.toLocaleString('nl-BE') + ', per maand € ' + vs.month.toLocaleString('nl-BE', { maximumFractionDigits: 2 }) + ', excl. btw)');
    notes.push('Geboekt via digital-impression.be');

    var body = {
      start: new Date(selSlot).toISOString(),
      eventTypeId: EVENT,
      attendee: { name: naam, email: mail, timeZone: (Intl.DateTimeFormat().resolvedOptions().timeZone || TZ), language: 'nl' },
      location: waar === 'adres' ? { type: 'attendeeAddress', address: adres } : { type: 'integration', integration: 'cal-video' },
      bookingFieldsResponses: { notes: notes.join('\n') },
      metadata: { bron: 'website' }
    };
    els.err.hidden = true; els.go.classList.add('is-busy'); els.go.disabled = true;
    fetch(API + '/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json', 'cal-api-version': '2024-08-13' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.j || res.j.status !== 'success') {
          var msg = (res.j && res.j.error && res.j.error.message) || '';
          var taken = /available|booked|taken|conflict|no_available_users/i.test(msg);
          var e2 = new Error(msg); e2.taken = taken; throw e2;
        }
        done(res.j.data || {}, naam, waar, adres);
      })
      .catch(function (er) {
        if (er && er.taken) {
          delete cache[monthKey(view.y, view.m)];
          els.err.innerHTML = 'Dat moment werd net door iemand anders genomen. <a href="#" data-back>Kies een ander moment</a>.';
        } else {
          els.err.innerHTML = 'Dat lukte niet. Probeer het opnieuw, of <a href="' + fallbackLink() + '" target="_blank" rel="noopener">rond de afspraak af op cal.com</a>.';
        }
        els.err.hidden = false;
      })
      .then(function () { els.go.classList.remove('is-busy'); els.go.disabled = false; });
  });
  els.err.addEventListener('click', function (e) {
    if (e.target.matches('[data-back]')) { e.preventDefault(); step(1); showMonth(view.y, view.m); }
  });

  function done(data, naam, waar, adres) {
    var dt = new Date(selSlot), end = new Date(dt.getTime() + LEN * 60000);
    var voor = naam.split(' ')[0];
    els.okH.textContent = 'Tot dan, ' + voor + '!';
    els.okP.textContent = cap(fDay.format(dt)) + ' om ' + fTime.format(dt) + ', ' + (waar === 'adres' ? 'bij u in de zaak' : 'online via video') + '. De bevestiging staat in uw mailbox.';
    var stamp = function (x) { return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var loc = waar === 'adres' ? adres : (data.meetingUrl || data.location || 'Online via video');
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Digital Impression//Afspraak//NL', 'BEGIN:VEVENT',
      'UID:' + (data.uid || Date.now()) + '@digital-impression.be', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(dt), 'DTEND:' + stamp(end),
      'SUMMARY:Kennismaking met Digital Impression', 'LOCATION:' + String(loc).replace(/[,;]/g, '\\$&'),
      'DESCRIPTION:Een half uur om te overlopen wat u nodig hebt. Vragen? Bel 0496 25 14 45.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    els.ics.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    step(3);
  }

  /* pas laden als de agenda in zicht komt */
  function start() { if (started) return; started = true; showMonth(view.y, view.m, true); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { start(); io.disconnect(); } }, { rootMargin: '900px 0px' });
    io.observe(bk);
  } else start();
  skeleton();
  els.month.textContent = fMonth.format(new Date(Date.UTC(view.y, view.m, 15)));
})();
