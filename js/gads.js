/* Digital Impression: de prijsschuif voor Google Ads. Eén schuif, drie bedragen en het totaal per maand. */
(() => {
  const F = (n) => '\u20ac\u00a0' + n.toLocaleString('nl-BE');
  const rd = (v, s) => Math.round(v / s) * s;
  document.querySelectorAll('[data-gsl]').forEach((box) => {
    const r = box.querySelector('.gsl__range');
    if (!r) return;
    const cel = (k) => box.querySelector('[data-gsl-v="' + k + '"] i');
    const set = () => {
      const t = r.value / 100;
      r.style.setProperty('--p', r.value + '%');
      const be = rd(99 + t * 401, 5), ad = rd(99 + t * 1901, 25);
      cel('op').textContent = F(rd(249 + t * 500, 5));
      cel('be').textContent = F(be);
      cel('ad').textContent = F(ad);
      const tot = cel('tot'); if (tot) tot.textContent = F(be + ad);
    };
    r.addEventListener('input', set);
    set();
  });
})();
