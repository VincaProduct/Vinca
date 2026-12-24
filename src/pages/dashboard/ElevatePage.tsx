import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CompassBookingModal from '@/components/compass/CompassBookingModal';
import { User, TrendingUp, Zap, Compass as CompassIcon } from 'lucide-react';

const GREEN   = '#06A969';
const DARK_BG = '#0D2818';
// Ink colours that switch with the light/dark theme (index.css)
const INK       = 'var(--cp-ink)';
const INK_SOFT  = 'var(--cp-ink-soft)';
const INK_FAINT = 'var(--cp-ink-faint)';

// ─── Scroll-reveal hook ───────────────────────────────────────
function useReveal(stagger = 150) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    children.forEach((c) => {
      c.style.opacity = '0';
      c.style.transform = 'translateY(20px)';
      c.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    });
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        children.forEach((c, i) =>
          setTimeout(() => { c.style.opacity = '1'; c.style.transform = 'translateY(0)'; }, i * stagger)
        );
        obs.disconnect();
      }
    }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [stagger]);
  return ref;
}

function useRevealLeft(stagger = 180) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    children.forEach((c) => {
      c.style.opacity = '0';
      c.style.transform = 'translateX(-28px)';
      c.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        children.forEach((c, i) =>
          setTimeout(() => { c.style.opacity = '1'; c.style.transform = 'translateX(0)'; }, i * stagger)
        );
        obs.disconnect();
      }
    }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [stagger]);
  return ref;
}

// ─── What's included (hero card roadmap) ──────────────────────
const COMPASS_INCLUDES = [
  { title: 'Your contact person at Vinca',   desc: 'The same person, every time' },
  { title: 'Retirement goal conversations',  desc: 'One-to-one, about your goal and your numbers' },
  { title: 'Regular check-ins',              desc: 'On your mutual funds' },
  { title: 'Your questions answered',        desc: 'In plain words' },
];

// One 8-second loop: the line fills top to bottom and each step lights up as
// the fill reaches it, all stay lit for a moment, then everything resets
const ROAD_LOOP = 8;
const roadKeyframes = COMPASS_INCLUDES.map((_, i) => {
  const at = 5 + (60 * i) / (COMPASS_INCLUDES.length - 1);
  return `@keyframes cp-road-step${i} {
    0%, ${at - 0.1}% { opacity: var(--off); transform: scale(var(--off-scale)); }
    ${at + 3}% { opacity: 1; transform: scale(var(--pop)); }
    ${at + 6}%, 88% { opacity: 1; transform: scale(1); }
    96%, 100% { opacity: var(--off); transform: scale(var(--off-scale)); }
  }
  .cp-road-step${i} { animation: cp-road-step${i} ${ROAD_LOOP}s linear infinite; }`;
}).join('\n');

// ─── Checkmark SVG ────────────────────────────────────────────
const Check = () => (
  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
    <path d="M1 3.5L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Main component ───────────────────────────────────────────
export default function ElevatePage() {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [openFAQ, setOpenFAQ]           = useState<number | null>(null);

  // ffr score ref removed — not needed on this page

  const s2Ref    = useReveal(130);
  const leftRef  = useRevealLeft(160);

  const openModal = () => setModalOpen(true);

  const s2Items = [
    { icon: <User size={22} color="white" />,       title: 'Your contact person at Vinca',          desc: 'One person who knows your retirement goal. The same person, every time.' },
    { icon: <TrendingUp size={22} color="white" />, title: 'Regular check-ins on your mutual funds', desc: 'We look at your mutual funds with you and talk through what has changed.' },
    { icon: <CompassIcon size={22} color="white" />, title: 'Your retirement goal',                  desc: 'We talk about when you want to retire and the gap in your numbers.' },
    { icon: <Zap size={22} color="white" />,        title: 'Always responsive',                     desc: 'Same-day responses to your questions, not when a slot opens up.' },
  ];

  const faqs = [
    { q: 'Is Compass right for me?',
      a: 'Compass is for people with a retirement goal who want one person to talk to about it, instead of doing it alone.' },
    { q: 'What does Compass actually do?',
      a: 'You get one-to-one conversations about your retirement goal and regular check-ins on your mutual funds.' },
    { q: 'What if my contact person changes?',
      a: 'Your goal and history stay with Vinca, not with one individual, so the next person continues from the same place.' },
    { q: 'What does it cost?',
      a: 'There is no fee for Compass. As an AMFI-registered mutual fund distributor, Vinca earns commission from fund houses on investments made through us, and we disclose this upfront.' },
    { q: 'How do I get started?',
      a: 'Answer 3 short questions and pick a time. We call you for a 5-minute intro call.' },
    { q: 'Is my financial data safe?',
      a: 'Yes. Encrypted, never sold. See our Privacy Policy for who helps us run the service. Vinca is AMFI registered.' },
  ];

  return (
    <div className="w-full" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* CSS animations — GPU-only (transform + opacity) */}
      <style>{`
        @keyframes cp-rise {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        @keyframes cp-float {
          0%, 100% { transform: translateY(0px);  }
          50%       { transform: translateY(-10px); }
        }
        @keyframes cp-fade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .cp-rise  { animation: cp-rise  0.7s cubic-bezier(.22,1,.36,1) both; }
        .cp-float { animation: cp-float 4.5s ease-in-out infinite; }
        .cp-fade  { animation: cp-fade  0.5s ease both; }
        @keyframes cp-road-fill {
          0%, 5%  { transform: scaleY(0); opacity: 1; }
          65%, 88% { transform: scaleY(1); opacity: 1; }
          96%, 100% { transform: scaleY(1); opacity: 0; }
        }
        .cp-road-fill { transform-origin: top; animation: cp-road-fill ${ROAD_LOOP}s linear infinite; }
        .cp-road-dot  { --off: 0; --off-scale: 0.4; --pop: 1.25; }
        .cp-road-text { --off: 0.4; --off-scale: 1; --pop: 1; transform-origin: left center; }
        ${roadKeyframes}
        @media (prefers-reduced-motion: reduce) {
          .cp-road-fill, .cp-road-dot, .cp-road-text { animation: none; }
        }
      `}</style>

      {/* ══════════════════════════════════════════════════════
          SECTION 1 — HERO
      ══════════════════════════════════════════════════════ */}
      <section className="w-full min-h-screen bg-white flex items-center px-20 py-20 max-md:px-5 max-md:py-12">
        <div className="w-full max-w-7xl mx-auto flex items-center gap-20 max-md:flex-col max-md:gap-14">

          {/* Left */}
          <div className="flex-1 flex flex-col gap-7 max-w-lg">

            <div className="cp-rise" style={{ animationDelay: '0ms' }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: DARK_BG, border: '1px solid rgba(6,169,105,0.35)' }}>
                <CompassIcon size={13} color={GREEN} />
                <span className="text-[11px] font-bold tracking-widest text-white uppercase">Vinca Wealth</span>
              </div>
            </div>

            {/* Brand name as hero */}
            <div className="cp-rise" style={{ animationDelay: '80ms' }}>
              <p className="text-8xl font-black leading-none tracking-tight max-md:text-6xl" style={{ color: INK }}>
                Compass.
              </p>
            </div>

            <div className="cp-rise" style={{ animationDelay: '180ms' }}>
              <p className="text-xl font-medium leading-snug" style={{ color: INK_SOFT }}>
                One-to-one retirement goal conversations.
              </p>
            </div>

            <p className="cp-rise text-base text-gray-500 leading-relaxed" style={{ animationDelay: '300ms' }}>
              One person at Vinca to talk to about your retirement goal, who helps you stay regular with your mutual fund investments.
            </p>

            <div className="cp-rise flex flex-col gap-3" style={{ animationDelay: '420ms' }}>
              <button onClick={openModal}
                className="w-fit px-8 py-4 rounded-full font-semibold text-white text-sm transition-all duration-200 hover:opacity-90 hover:scale-[1.02]"
                style={{ background: GREEN }}>
                Book a Compass call →
              </button>
            </div>
          </div>

          {/* Right — What's included: a roadmap that fills top to bottom, on a loop */}
          <div className="flex-1 flex justify-center max-md:w-full cp-fade" style={{ animationDelay: '300ms' }}>
            <div className="cp-float w-full max-w-sm rounded-3xl overflow-hidden" style={{ background: DARK_BG, boxShadow: '0 24px 64px rgba(0,0,0,0.22)' }}>
              <div className="px-8 pt-8 pb-6">
                <div className="flex items-center gap-2 mb-6">
                  <CompassIcon size={13} color={GREEN} />
                  <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: GREEN }}>Compass · What's included</span>
                </div>
                <p className="text-white font-black text-xl mb-1" style={{ letterSpacing: '-0.02em' }}>What you get with Compass</p>
                <p className="text-xs mb-7" style={{ color: 'rgba(255,255,255,0.45)' }}>No programme fee, open to all</p>

                <div className="relative">
                  {/* Track and its moving fill, from the first dot to the last */}
                  <div className="absolute left-[11px] top-3 bottom-8 w-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <div className="cp-road-fill absolute inset-0 rounded-full" style={{ background: GREEN }} />
                  </div>

                  {COMPASS_INCLUDES.map((item, i) => (
                    <div key={item.title} className="relative flex gap-4 pb-6 last:pb-0">
                      <div className="relative w-6 h-6 flex-shrink-0">
                        <div className="absolute inset-0 rounded-full" style={{ background: '#16351F', border: '1.5px solid rgba(255,255,255,0.12)' }} />
                        <div className={`cp-road-dot cp-road-step${i} absolute inset-0 rounded-full flex items-center justify-center`}
                          style={{ background: GREEN, boxShadow: '0 0 0 4px rgba(6,169,105,0.18), 0 0 18px rgba(6,169,105,0.55)' }}>
                          <Check />
                        </div>
                      </div>
                      <div className={`cp-road-text cp-road-step${i} min-w-0`}>
                        <p className="text-sm font-semibold text-white leading-6">{item.title}</p>
                        <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-8 py-5" style={{ background: 'rgba(255,255,255,0.04)', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-[10px] font-semibold uppercase tracking-widest mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Programme fee</p>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-white font-bold">None</p>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: 'rgba(6,169,105,0.18)', color: GREEN }}>Open to all</span>
                </div>
                <p className="text-[11px] mt-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Vinca earns commission from fund houses</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECTION 2 — HOW IT WORKS
      ══════════════════════════════════════════════════════ */}
      <section className="w-full" style={{ background: 'var(--ui-subtle)' }}>
        <div className="max-w-6xl mx-auto px-20 py-20 max-md:px-5 max-md:py-12">
          <p className="text-[11px] tracking-widest uppercase text-gray-400 mb-12">How Compass works</p>

          <div className="grid grid-cols-3 gap-0 max-md:grid-cols-1" style={{ borderLeft: '1px solid var(--ui-line)' }}>
            {[
              { step: '01', time: '2 minutes',  title: 'Answer and pick a time',
                body: 'Answer 3 short questions, then choose a time from Monday to Saturday, from tomorrow onwards.' },
              { step: '02', time: '5 minutes', title: 'We call you',
                body: 'A short intro call around the time you chose. If you want to go further, we agree a time for a longer conversation.' },
              { step: '03', time: 'Ongoing', title: 'Regular check-ins',
                body: 'We check in on your mutual funds and your retirement goal, and help you stay regular with your investments.' },
            ].map(s => (
              <div key={s.step} className="px-10 py-10 max-md:px-6 max-md:py-8" style={{ borderRight: '1px solid var(--ui-line)' }}>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-4xl font-black" style={{ color: INK_FAINT }}>{s.step}</span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'rgba(6,169,105,0.1)', color: GREEN }}>{s.time}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{s.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECTION 3 — WHAT COMPASS COVERS
      ══════════════════════════════════════════════════════ */}
      <section className="w-full" style={{ background: DARK_BG }}>
        <div className="max-w-6xl mx-auto px-20 py-24 max-md:px-5 max-md:py-14">
          <p className="text-[11px] tracking-widest uppercase mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            What Compass covers
          </p>
          <h2 className="text-5xl font-black text-white mb-20 max-w-lg leading-tight max-md:text-3xl">
            One person.<br />Your retirement goal.
          </h2>

          <div ref={s2Ref} className="grid grid-cols-2 max-md:grid-cols-1"
            style={{ borderTop: '1px solid rgba(255,255,255,0.07)', borderLeft: '1px solid rgba(255,255,255,0.07)' }}>
            {s2Items.map((item) => (
              <div key={item.title} className="p-12 max-md:p-8 transition-all duration-300 hover:bg-white/[0.02]"
                style={{ borderRight: '1px solid rgba(255,255,255,0.07)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-6"
                  style={{ background: 'rgba(6,169,105,0.15)' }}>
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{item.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECTION 4 — WHO IT'S FOR
      ══════════════════════════════════════════════════════ */}
      <section className="w-full bg-white">
        <div className="max-w-6xl mx-auto px-20 py-24 max-md:px-5 max-md:py-14">
          <div className="flex gap-24 max-md:flex-col max-md:gap-12">

            <div className="w-64 flex-shrink-0 max-md:w-full">
              <div className="sticky top-24">
                <p className="text-[11px] tracking-widest uppercase text-gray-400 mb-4">Who it's for</p>
                <h2 className="text-3xl font-black text-gray-900 leading-tight">
                  Compass is for people whose retirement deserves more than good intentions.
                </h2>
              </div>
            </div>

            <div ref={leftRef} className="flex-1 flex flex-col">
              <p className="text-xl text-gray-500 leading-relaxed mb-12 font-medium">
                A retirement plan that sits in a spreadsheet is not a plan. It helps to have someone to talk to, and to look at it regularly.
              </p>

              {[
                { label: 'You have a retirement goal, but no one to talk to about it.',
                  body: 'You have the income and the intention. Compass gives you one person at Vinca to talk it through with.' },
                { label: 'Your income has changed. Your SIPs have not.',
                  body: 'Life moves on and old SIPs stay the same. Regular check-ins help you see where you stand.' },
                { label: 'You want to stay regular with your investments.',
                  body: 'Your contact person at Vinca helps you stay regular with your mutual fund investments.' },
              ].map((item, i) => (
                <div key={i} className="py-8" style={{ borderTop: '1px solid var(--ui-muted)' }}>
                  <p className="font-bold text-gray-900 text-lg mb-2">{item.label}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}

              <div className="pt-8 mt-2" style={{ borderTop: '1px solid var(--ui-muted)' }}>
                <p className="text-sm text-gray-400 mb-1">Not ready for Compass yet?</p>
                <button onClick={() => navigate('/dashboard/ffr')}
                  className="text-sm font-semibold underline-offset-2 underline transition-colors"
                  style={{ color: GREEN }}>
                  Start with your Financial Freedom Score →
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Client quotes are hidden until they are confirmed */}

      {/* ══════════════════════════════════════════════════════
          SECTION 6 — FAQ
      ══════════════════════════════════════════════════════ */}
      <section className="w-full bg-white">
        <div className="max-w-3xl mx-auto px-20 py-20 max-md:px-5 max-md:py-14">
          <p className="text-[11px] tracking-widest uppercase text-gray-400 mb-10">Questions</p>
          {faqs.map((faq, i) => (
            <div key={i} style={{ borderBottom: '1px solid var(--ui-muted)' }}>
              <button onClick={() => setOpenFAQ(openFAQ === i ? null : i)}
                className="w-full flex items-center justify-between py-6 text-left bg-transparent border-none cursor-pointer group">
                <span className="text-base font-semibold text-gray-900 pr-6 group-hover:text-gray-700 transition-colors">{faq.q}</span>
                <span className="text-xl flex-shrink-0 transition-transform duration-200"
                  style={{ color: GREEN, transform: openFAQ === i ? 'rotate(45deg)' : 'rotate(0deg)', display: 'inline-block' }}>+</span>
              </button>
              <div style={{ maxHeight: openFAQ === i ? '220px' : 0, overflow: 'hidden', transition: 'max-height 0.3s ease' }}>
                <p className="text-gray-500 text-sm leading-relaxed pb-6">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SECTION 7 — FINAL CTA
      ══════════════════════════════════════════════════════ */}
      <section className="w-full relative overflow-hidden text-center px-20 py-28 max-md:px-5" style={{ background: DARK_BG }}>
        <div className="absolute inset-0 flex items-end justify-center pointer-events-none select-none overflow-hidden">
          <span className="font-black leading-none" style={{ fontSize: 220, color: 'rgba(255,255,255,0.025)', letterSpacing: '-0.04em' }}>COMPASS</span>
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <CompassIcon size={32} color={GREEN} className="mb-6" />
          <h2 className="text-5xl font-black text-white mb-4 max-md:text-3xl">
            Talk to a real person<br />about your retirement goal.
          </h2>
          <p className="text-gray-400 mb-10 text-base max-w-md">
            A 5-minute intro call. No fee.
          </p>
          <button onClick={openModal}
            className="font-bold px-10 py-4 rounded-full text-base text-white transition-all duration-200 hover:scale-[1.03] hover:opacity-95"
            style={{ background: GREEN, boxShadow: '0 10px 30px rgba(6,169,105,0.35)' }}>
            Book a Compass call →
          </button>
          <p className="text-sm mt-5" style={{ color: 'rgba(255,255,255,0.3)' }}>No obligation. No spam.</p>
        </div>
      </section>

      <CompassBookingModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
