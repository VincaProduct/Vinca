import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import CompassBookingModal from '@/components/compass/CompassBookingModal';
import CompassPhone, { CompassStill, PhoneFrame } from '@/components/compass/CompassPhone';
import { COMPASS } from '@/content/compass';

const PREVIEW_IMAGES = { score: '/hero/ffr-score', market: '/hero/mkt-pulse' };
/** A heading with some of its words in brand green, like the homepage headline */
const withGreen = (text: string, words: string) => {
  const [before, after] = text.split(words);
  return after === undefined ? text : <>{before}<span className="text-primary">{words}</span>{after}</>;
};

const H2 = 'text-2xl font-bold leading-tight text-foreground sm:text-3xl';

/** Public Compass page: what the call is, and booking it without signing in */
const CompassPage = () => {
  const [booking, setBooking] = useState(false);
  const [stickyShown, setStickyShown] = useState(false);
  const heroButton = useRef<HTMLDivElement>(null);
  const lastButton = useRef<HTMLDivElement>(null);

  // On phones the button stays at the bottom while neither of the page's own
  // buttons is on screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      setStickyShown(![...visible.values()].some(Boolean));
    });
    [heroButton.current, lastButton.current].forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const bookButton = (className = '') => (
    <Button size="lg" onClick={() => setBooking(true)} className={`h-auto min-h-[54px] px-8 py-3 text-base font-semibold ${className}`}>
      {COMPASS.button}
      <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
    </Button>
  );

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Header />
      <main>
        <section className="relative overflow-hidden px-4 pb-14 pt-24 sm:px-6 sm:pt-28 lg:px-16 lg:pb-20 lg:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 70% 55% at 75% 35%, hsl(158 64% 52% / 0.08), transparent 70%)' }} />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-relaxed sm:text-sm" style={{ color: 'var(--brand-text)' }}>{COMPASS.eyebrow}</p>
              <h1 className="mt-3 text-[2.1rem] font-bold leading-[1.12] text-foreground sm:text-5xl lg:text-[3.4rem]" style={{ textWrap: 'balance' } as React.CSSProperties}>{withGreen(COMPASS.h1, 'real person')}</h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{COMPASS.text}</p>
              <div ref={heroButton} className="mt-6 flex flex-col gap-2 sm:items-start">
                {bookButton('w-full sm:w-auto')}
                <p className="text-center text-sm text-muted-foreground">{COMPASS.buttonNote}</p>
              </div>
            </div>
            <CompassPhone className="w-[230px] sm:w-[250px]" />
          </div>
        </section>

        <section className="border-t border-border bg-muted/30 px-4 py-14 sm:px-6 lg:px-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
            <div>
              <h2 className={H2}>{withGreen(COMPASS.stepsHeading, 'works')}</h2>
              <ol className="mt-6 grid gap-5">
                {COMPASS.steps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{s.title}</h3>
                      <p className="mt-0.5 text-muted-foreground">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className={H2}>{withGreen(COMPASS.topicsHeading, 'talk about')}</h2>
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {COMPASS.topics.map((t) => <li key={t} className="py-4 text-lg font-medium text-foreground">{t}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-16 lg:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className={`${H2} text-center`}>{withGreen(COMPASS.previewsHeading, 'Vinca dashboard')}</h2>
            <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-6">
              {COMPASS.previews.map((p) => (
                <figure key={p.key} className="text-center">
                  <PhoneFrame className="w-[220px]">
                    {p.key === 'compass' ? <CompassStill /> : (
                      <img src={`${PREVIEW_IMAGES[p.key]}-300.webp`} srcSet={`${PREVIEW_IMAGES[p.key]}-300.webp 300w, ${PREVIEW_IMAGES[p.key]}.webp 600w`} sizes="206px"
                        alt="" width={600} height={1167} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
                    )}
                  </PhoneFrame>
                  <figcaption className="mx-auto mt-5 max-w-[260px]">
                    <span className="block text-lg font-semibold text-foreground">{p.title}</span>
                    <span className="mt-1 block text-muted-foreground">{p.text}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-8 text-center text-sm text-muted-foreground">{COMPASS.previewsNote}</p>
          </div>
        </section>

        <section className="border-t border-border bg-muted/30 px-4 py-14 sm:px-6 lg:px-16 lg:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className={H2}>{withGreen(COMPASS.paidHeading, 'paid')}</h2>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{COMPASS.paidText}</p>
            <h2 className={`${H2} mt-14`}>{COMPASS.faqsHeading}</h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {COMPASS.faqs.map((f) => (
                <div key={f.question} className="py-4">
                  <dt className="font-semibold text-foreground">{f.question}</dt>
                  <dd className="mt-1 text-muted-foreground">{f.answer}</dd>
                </div>
              ))}
            </dl>
            <div ref={lastButton} className="mt-10 flex flex-col items-center gap-2">
              {bookButton('w-full sm:w-auto')}
              <p className="text-sm text-muted-foreground">{COMPASS.buttonNote}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {stickyShown && !booking && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
          {bookButton('w-full')}
        </div>
      )}
      <CompassBookingModal open={booking} onOpenChange={setBooking} />
    </div>
  );
};

export default CompassPage;
