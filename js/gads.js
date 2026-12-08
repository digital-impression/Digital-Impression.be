/* Digital Impression: de prijsschuif voor Google Ads. Eén schuif, drie bedragen. */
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
      cel('op').textContent = F(rd(249 + t * 500, 5));
      cel('be').textContent = F(rd(99 + t * 401, 5));
      cel('ad').textContent = F(rd(99 + t * 1901, 25));
    };
    r.addEventListener('input', set);
    set();
  });
})();
