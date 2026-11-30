import Nav from './components/Nav';
import Booking from './components/Booking';
import { img, GBP } from './site';

const Star = ({ className = '' }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className={`size-4 fill-current ${className}`}>
    <path d="m10 1.5 2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7Z" />
  </svg>
);
const Stars = ({ className }) => (
  <span className={`flex gap-0.5 ${className}`}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}</span>
);

const treatments = [
  { name: 'Gelaatsverzorging', from: '€ 99', src: 't-gelaat.webp', alt: 'Gelaatsverzorging met een warme handdoek', w: 600, h: 800 },
  { name: 'HydraFacial', from: '€ 175', src: 'hydra.webp', alt: 'De serums en opzetstukken van het HydraFacial-toestel', w: 1200, h: 1800 },
  { name: 'Wenkbrauwen en wimpers', from: '€ 15', src: 't-brows.webp', alt: 'Sarah-Jane werkt aan de wenkbrauwen van een klant', w: 500, h: 700 },
  { name: 'Make-up', from: '€ 50', src: 't-makeup.webp', alt: 'Make-up wordt aangebracht rond de ogen', w: 500, h: 700 },
  { name: 'Voeten en ontharen', from: '€ 30', src: 't-voeten.webp', alt: 'Voetverzorging in de salon', w: 600, h: 800 },
];

const prices = [
  { group: 'Gelaatsverzorging', rows: [
    ['Quick facial', '45 minuten, epileren en uitzuiveren', '€ 99'],
    ['Vitamine Boost', '', '€ 119'],
    ['Bio Peel', 'kruidenpeeling', '€ 119'],
    ['Dermaplaning', 'met vitamine C en B3', '€ 129'],
    ['Oxygeneo complete', '', '€ 135'],
    ['Belevingsfacial', 'met hoofdhuid-, hals-, schouder-, hand- en armmassage', '€ 150'],
  ] },
  { group: 'HydraFacial', rows: [
    ['Silver', 'met booster en medisch ledlicht', '€ 175'],
    ['Gold', 'met booster en medisch ledlicht', '€ 195'],
    ['Diamond', 'met booster en medisch ledlicht', '€ 225'],
  ] },
  { group: 'Wenkbrauwen en wimpers', rows: [
    ['Wenkbrauwen vormgeven', 'met filmhars en pincet', '€ 15'],
    ['Vormgeven en kleuren', '', '€ 28'],
    ['Hennabrows', '', '€ 38'],
    ['Wimpers kleuren', '', '€ 15'],
    ['Wimperlift', 'kleuren inbegrepen', '€ 75'],
  ] },
  { group: 'Make-up', rows: [
    ['Dagmake-up', '', '€ 50'],
    ['Avondmake-up', '', '€ 65'],
    ['Workshop 1 op 1', '90 minuten', '€ 75'],
    ['Bruidsmake-up op locatie', 'proef inbegrepen', '€ 195'],
  ] },
  { group: 'Voeten en ontharen', rows: [
    ['Gespecialiseerde voetverzorging', '', '€ 45'],
    ['Voetverzorging met lakken', '', '€ 55'],
    ['Harsen onderbenen met knie', '', '€ 35'],
    ['Harsen volledige benen', '', '€ 48'],
    ['Laserontharing', 'per zone, oksels € 80', 'vanaf € 30'],
  ] },
];

const reviews = [
  { q: 'Je vertrekt niet alleen met een stralende huid of mooie wimpers, maar ook helemaal ontspannen en met een goed gevoel.', n: 'Els De Brucker' },
  { q: 'Elke afspraak voelt voor mij als een momentje om even helemaal tot rust te komen. Alles is zo ontspannen en rustig dat je echt even uit de dagelijkse drukte bent.', n: 'Karen Teuwen' },
  { q: 'Het is altijd heel erg fijn om bij Sarah-Jane langs te gaan, ookal is dat niet vaak per jaar, elke keer even vriendelijk en behulpzaam en ze bekijkt samen welke behandeling het meest geschikt is', n: 'Kayleigh Reuten' },
];

const hours = [['Dinsdag', '9 tot 18 uur'], ['Woensdag', '8.30 tot 13.30 uur'], ['Donderdag', '9 tot 17 uur'], ['Vrijdag', '9 tot 17 uur']];

export default function Page() {
  return (
    <>
      <Nav />
      <main id="top">
        {/* hero */}
        <section aria-labelledby="h-hero" className="pt-12 lg:pt-20">
          <div className="wrap enter">
            <p className="t-eyebrow text-stone">Schoonheidssalon in Tongeren</p>
            <h1 id="h-hero" className="t-display mt-4 max-w-[12ch] lg:mt-6 lg:max-w-[17ch]">Tijd voor je huid, in de Kremersstraat.</h1>
            <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-6">
              <p className="t-lead text-stone lg:col-span-6">Sarah-Jane doet al meer dan twintig jaar gelaatsverzorging, HydraFacial, wenkbrauwen en wimpers, make-up en voetverzorging. Altijd op afspraak.</p>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end">
                <a href="#afspraak" className="btn btn-primary">Maak een afspraak</a>
                <a href="#prijzen" className="btn btn-outline">Bekijk de prijzen</a>
              </div>
            </div>
          </div>
          <div className="relative mt-12 lg:mt-16">
            <img src={img('hero.webp')} alt="Sarah-Jane in een roze blazer in haar salon in Tongeren" width="2000" height="1335" fetchPriority="high" className="h-[56vw] max-h-[760px] min-h-[300px] w-full object-cover object-[50%_30%]" />
            <div className="wrap relative">
              <p className="absolute -top-7 left-0 inline-flex h-14 items-center gap-3 rounded-full bg-canvas px-6 shadow-[0_1px_2px_rgba(0,0,0,.06),0_8px_24px_rgba(0,0,0,.08)]">
                <span className="t-title">5,0</span>
                <Stars className="text-gold-deep" />
                <span className="t-ui text-stone">109 reviews op Google</span>
              </p>
            </div>
          </div>
        </section>

        {/* behandelingen */}
        <section id="behandelingen" aria-labelledby="h-beh" className="py-20 lg:py-32">
          <div className="wrap">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="t-eyebrow text-stone">Behandelingen</p>
                <h2 id="h-beh" className="t-h1 mt-4">Waarvoor je bij Sarah‑Jane terechtkan</h2>
              </div>
              <p className="t-body-lg text-stone lg:col-span-4 lg:col-start-9 lg:self-end">Twijfel je wat je huid nodig heeft? Dan begint ze met een huidanalyse en kijkt ze samen met jou.</p>
            </div>
            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:mt-16 lg:grid-cols-5 lg:gap-6">
              {treatments.map((t, i) => (
                <li key={t.name} className={i === treatments.length - 1 ? 'max-sm:col-span-2' : ''}>
                  <a href="#prijzen" className="zoom group block">
                    <span className={`block overflow-hidden rounded-lg bg-hairline ${i === treatments.length - 1 ? 'aspect-[4/5] max-sm:aspect-[16/10]' : 'aspect-[4/5]'}`}>
                      <img src={img(t.src)} alt={t.alt} width={t.w} height={t.h} loading="lazy" className="size-full object-cover" />
                    </span>
                    <span className="t-title mt-4 block hyphens-auto break-words max-sm:text-[18px]">{t.name}</span>
                    <span className="t-ui mt-1 block text-ash">vanaf {t.from}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* over mij */}
        <section id="over" aria-labelledby="h-over" className="bg-clay py-20 text-on-dark lg:py-32">
          <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-5">
              <p className="t-eyebrow text-on-dark">Over mij</p>
              <h2 id="h-over" className="t-h1 mt-4">Ik ben Sarah-Jane.</h2>
              <p className="t-lead mt-6">Ik ben al meer dan twintig jaar bezig met huid en verzorging.</p>
              <p className="mt-6 max-w-[52ch]">Jarenlang combineerde ik mijn salon met lesgeven aan schoonheidsspecialisten. Tot ik besloot om voluit voor mijn salon en mijn klanten te kiezen. Thuis ben ik mama van drie.</p>
              <ul className="mt-10 flex flex-wrap gap-4">
                <li className="grid size-32 place-items-center rounded-full border border-on-dark/40 text-center"><span><span className="t-title block">20+ jaar</span><span className="t-ui">in het vak</span></span></li>
                <li className="grid size-32 place-items-center rounded-full border border-on-dark/40 text-center"><span><span className="t-title block">5,0</span><span className="t-ui">op Google</span></span></li>
              </ul>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <img src={img('sarahjane.webp')} alt="Sarah-Jane zit tussen de planten in haar salon" width="1600" height="1508" loading="lazy" className="w-full rounded-xl object-cover" />
            </div>
          </div>
        </section>

        {/* prijzen */}
        <section id="prijzen" aria-labelledby="h-prijs" className="py-20 lg:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-4">
              <p className="t-eyebrow text-stone">Prijzen</p>
              <h2 id="h-prijs" className="t-h1 mt-4">Wat het kost</h2>
              <p className="t-body-lg mt-6 text-stone">Een selectie uit de prijslijst. Staat jouw behandeling er niet tussen, zoals microneedling of een andere laserzone? <a href="#afspraak" className="link text-ink">Vraag het even</a>.</p>
              <img src={img('spiegel.webp')} alt="Sarah-Jane brengt een masker aan voor de spiegel" width="1600" height="1068" loading="lazy" className="mt-10 w-full rounded-lg object-cover max-lg:hidden" />
            </div>
            <div className="grid gap-12 lg:col-span-7 lg:col-start-6 xl:grid-cols-2 xl:gap-x-12">
              {prices.map((g) => (
                <div key={g.group}>
                  <h3 className="t-title border-b border-ink pb-3">{g.group}</h3>
                  <ul>
                    {g.rows.map(([n, m, p]) => (
                      <li key={n} className="flex items-baseline justify-between gap-4 border-b border-hairline py-3">
                        <span>
                          <span className="block">{n}</span>
                          {m && <span className="t-ui block text-ash">{m}</span>}
                        </span>
                        <span className="shrink-0 tabular-nums">{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* reviews */}
        <section id="reviews" aria-labelledby="h-rev" className="bg-ink-band py-20 text-on-dark lg:py-32">
          <div className="wrap">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="t-eyebrow text-mute">Reviews</p>
                <h2 id="h-rev" className="t-h1 mt-4">Wat klanten schrijven</h2>
              </div>
              <p className="flex items-center gap-3"><span className="t-title">5,0</span><Stars className="text-gold-soft" /><span className="t-ui text-mute">109 reviews op Google</span></p>
            </div>
            <ul className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-6">
              {reviews.map((r) => (
                <li key={r.n} className="flex flex-col justify-between gap-8 rounded-lg bg-canvas p-6 text-ink shadow-[0_1px_2px_rgba(0,0,0,.06),0_8px_24px_rgba(0,0,0,.08)] lg:p-8">
                  <blockquote className="t-lead">“{r.q}”</blockquote>
                  <p className="t-ui text-ash">{r.n}, op Google</p>
                </li>
              ))}
            </ul>
            <a href={GBP} target="_blank" rel="noopener" className="btn btn-on-dark mt-12">Alle reviews op Google</a>
          </div>
        </section>

        {/* afspraak */}
        <section id="afspraak" aria-labelledby="h-afspraak" className="py-20 lg:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-5">
              <p className="t-eyebrow text-stone">Afspraak</p>
              <h2 id="h-afspraak" className="t-h1 mt-4">Wanneer kom je langs?</h2>
              <p className="t-body-lg mt-6 text-stone">Kies een behandeling en een dag die je past. Je aanvraag staat daarna klaar in WhatsApp en Sarah-Jane laat weten wanneer je terechtkan.</p>
              <dl className="mt-10 border-t border-hairline">
                <div className="flex justify-between gap-4 border-b border-hairline py-3"><dt className="text-ash">Adres</dt><dd className="text-right"><a className="link" href={GBP} target="_blank" rel="noopener">Kremersstraat 15, 3700 Tongeren</a></dd></div>
                <div className="flex justify-between gap-4 border-b border-hairline py-3"><dt className="text-ash">Bellen</dt><dd><a className="link tabular-nums" href="tel:+32479417019">0479 41 70 19</a></dd></div>
                <div className="flex justify-between gap-4 border-b border-hairline py-3"><dt className="text-ash">Mail</dt><dd><a className="link" href="mailto:beauty@sarah-jane.be">beauty@sarah-jane.be</a></dd></div>
                {hours.map(([d, h]) => (
                  <div key={d} className="flex justify-between gap-4 border-b border-hairline py-3"><dt className="text-ash">{d}</dt><dd className="tabular-nums">{h}</dd></div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <Booking />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink-band py-16 text-on-dark lg:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <img src={img('logo-w.png')} alt="Sarah-Jane, your beauty expert" width="640" height="113" loading="lazy" className="h-7 w-auto" />
            <p className="mt-4 text-mute">Schoonheidssalon in Tongeren. Op afspraak.</p>
          </div>
          <div className="lg:col-span-3 lg:col-start-6">
            <h3 className="t-eyebrow text-mute">Contact</h3>
            <ul className="mt-4 space-y-2">
              <li>Kremersstraat 15, 3700 Tongeren</li>
              <li><a className="link" href="tel:+32479417019">0479 41 70 19</a></li>
              <li><a className="link" href="mailto:beauty@sarah-jane.be">beauty@sarah-jane.be</a></li>
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h3 className="t-eyebrow text-mute">Open</h3>
            <ul className="mt-4 space-y-2">
              <li>Di 9 tot 18 uur</li>
              <li>Wo 8.30 tot 13.30 uur</li>
              <li>Do en vr 9 tot 17 uur</li>
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h3 className="t-eyebrow text-mute">Volgen</h3>
            <ul className="mt-4 space-y-2">
              <li><a className="link" href="https://www.instagram.com/sarahjanevanderkar/" target="_blank" rel="noopener">Instagram</a></li>
              <li><a className="link" href={GBP} target="_blank" rel="noopener">Google reviews</a></li>
            </ul>
          </div>
          <p className="t-ui flex flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-mute lg:col-span-12">
            <span>© 2026 Sarah-Jane</span>
            <span>Voorbeeldsite door <a className="link" href="#di">Digital Impression</a></span>
          </p>
        </div>
      </footer>
    </>
  );
}
