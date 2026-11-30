'use client';
import { useEffect, useRef, useState } from 'react';
import { img } from '../site';

const links = [
  { href: '#behandelingen', label: 'Behandelingen' },
  { href: '#over', label: 'Over mij' },
  { href: '#prijzen', label: 'Prijzen' },
  { href: '#reviews', label: 'Reviews' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const firstLink = useRef(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    firstLink.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const close = () => mq.matches && setOpen(false);
    mq.addEventListener('change', close);
    return () => mq.removeEventListener('change', close);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-canvas">
      <div className="demo border-b border-hairline">
        <p className="wrap py-2 text-center t-ui text-stone">
          Dit is een voorbeeldsite<span className="max-sm:hidden">, gemaakt door Stijn van Digital Impression</span>.{' '}
          <a className="link text-ink" href="#di">Meer uitleg onderaan</a>
        </p>
      </div>
      <nav className="wrap flex h-16 items-center justify-between gap-6 lg:h-20" aria-label="Hoofdmenu">
        <a href="#top" className="inline-flex min-h-11 shrink-0 items-center" aria-label="Sarah-Jane, naar boven">
          <img src={img('logo-d.png')} alt="Sarah-Jane, your beauty expert" width="640" height="113" className="h-6 w-auto lg:h-7" />
        </a>
        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <li key={l.href}><a className="t-ui text-stone link" href={l.href}>{l.label}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href="#afspraak" className="btn btn-primary max-lg:hidden">Maak een afspraak</a>
          <button
            ref={btn}
            type="button"
            className="relative grid size-11 place-items-center rounded-full border border-hairline lg:hidden"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Menu sluiten' : 'Menu openen'}
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-200 ease-[var(--ease-out)] ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-200 ease-[var(--ease-out)] ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </nav>
      {open && (
        <div id="menu" className="sheet absolute inset-x-0 top-full z-30 flex h-[calc(100dvh-100%)] flex-col overflow-y-auto border-t border-hairline bg-canvas px-5 pb-8 pt-4 lg:hidden">
          <ul className="flex flex-col">
            {links.map((l, i) => (
              <li key={l.href} className="border-b border-hairline">
                <a ref={i === 0 ? firstLink : null} href={l.href} onClick={() => setOpen(false)} className="t-h2 block py-4">{l.label}</a>
              </li>
            ))}
          </ul>
          <a href="#afspraak" onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">Maak een afspraak</a>
          <a href="tel:+32479417019" className="btn btn-outline mt-3 w-full">Bel 0479 41 70 19</a>
        </div>
      )}
    </header>
  );
}
