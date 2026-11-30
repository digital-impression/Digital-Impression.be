'use client';
import { useRef, useState } from 'react';
import { PHONE_WA } from '../site';

const behandelingen = [
  'Huidanalyse en advies', 'Gelaatsverzorging', 'HydraFacial', 'Belevingsfacial', 'Wenkbrauwen',
  'Wimperlift', 'Make-up', 'Bruidsmake-up', 'Voetverzorging', 'Ontharen met hars', 'Laserontharing',
];

export default function Booking() {
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState('');
  const form = useRef(null);

  const read = () => Object.fromEntries(new FormData(form.current).entries());

  const check = (v) => {
    const e = {};
    if (!v.naam?.trim()) e.naam = 'Vul je naam in.';
    if (!v.behandeling) e.behandeling = 'Kies een behandeling.';
    setErrors(e);
    if (Object.keys(e).length) {
      form.current.querySelector(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return false;
    }
    return true;
  };

  const text = (v) =>
    `Hallo Sarah-Jane, ik ben ${v.naam.trim()}. Ik wil graag een afspraak voor: ${v.behandeling}. ` +
    `Voorkeurdag: ${v.dag}, ${v.moment}.` + (v.bericht?.trim() ? `\n\n${v.bericht.trim()}` : '');

  const onSubmit = (ev) => {
    ev.preventDefault();
    const v = read();
    if (!check(v)) return;
    window.open(`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text(v))}`, '_blank', 'noopener');
    setSent('Je aanvraag staat klaar in WhatsApp. Verstuur hem daar om hem door te sturen.');
  };

  const onMail = () => {
    const v = read();
    if (!check(v)) return;
    window.location.href = `mailto:beauty@sarah-jane.be?subject=${encodeURIComponent('Afspraak: ' + v.behandeling)}&body=${encodeURIComponent(text(v))}`;
    setSent('Je aanvraag staat klaar in je mailprogramma.');
  };

  const field = (name) => ({ 'data-bad': !!errors[name] });
  const aria = (name) => ({ 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-err` : undefined });

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="rounded-lg bg-surface p-6 lg:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="field sm:col-span-2" {...field('naam')}>
          <label htmlFor="f-naam" className="t-ui mb-2 block font-semibold">Je naam</label>
          <input id="f-naam" name="naam" autoComplete="name" required {...aria('naam')} onInput={() => errors.naam && setErrors({ ...errors, naam: undefined })} />
          {errors.naam && <p id="naam-err" className="t-ui mt-2 text-error">{errors.naam}</p>}
        </div>
        <div className="field sm:col-span-2" {...field('behandeling')}>
          <label htmlFor="f-beh" className="t-ui mb-2 block font-semibold">Behandeling</label>
          <select id="f-beh" name="behandeling" required defaultValue="" {...aria('behandeling')} onChange={() => errors.behandeling && setErrors({ ...errors, behandeling: undefined })}>
            <option value="" disabled>Kies een behandeling</option>
            {behandelingen.map((b) => <option key={b}>{b}</option>)}
          </select>
          {errors.behandeling && <p id="behandeling-err" className="t-ui mt-2 text-error">{errors.behandeling}</p>}
        </div>
        <div className="field">
          <label htmlFor="f-dag" className="t-ui mb-2 block font-semibold">Voorkeurdag</label>
          <select id="f-dag" name="dag" defaultValue="Maakt niet uit">
            {['Maakt niet uit', 'Dinsdag', 'Woensdagvoormiddag', 'Donderdag', 'Vrijdag'].map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-moment" className="t-ui mb-2 block font-semibold">Moment</label>
          <select id="f-moment" name="moment" defaultValue="maakt niet uit">
            {['maakt niet uit', 'voormiddag', 'namiddag'].map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="field sm:col-span-2">
          <label htmlFor="f-msg" className="t-ui mb-2 block font-semibold">Iets wat ik moet weten?</label>
          <textarea id="f-msg" name="bericht" placeholder="Bijvoorbeeld: gevoelige huid, of een vraag over de behandeling" />
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <button type="submit" className="btn btn-primary w-full sm:w-auto">Maak een afspraak</button>
        <button type="button" onClick={onMail} className="t-ui link inline-flex min-h-11 items-center self-center px-2 text-stone">Liever per mail</button>
      </div>
      <p className="t-ui mt-4 text-ash" role="status" aria-live="polite">
        {sent || 'Er wordt niets vanzelf verstuurd. Je leest je bericht eerst na.'}
      </p>
    </form>
  );
}
