import { Check, Compass } from 'lucide-react';

/**
 * Compass screens drawn in code (sample data only), in the homepage's phone
 * frame. CompassPhone loops the booking in 8 seconds: answer a question, pick
 * a time, booked, with taps on the phone and a label popping out beside it.
 * CSS only. With reduced motion the same story plays as plain fades: nothing
 * slides, floats, pops or ripples.
 */
const LOOP = '8s';
const NAMES = ['1', '2', '3', 'pick1', 'pick2', 'pick3', 'tap1', 'tap2', 'tap3', 'pop', 'draw', 'ring', 'l1', 'l2', 'l3', 'up'];
/** What still plays with reduced motion: fades and colour changes only */
const FADES = ['1', '2', '3', 'pick1', 'pick2', 'pick3', 'l1', 'l2', 'l3', 'up'];
const CSS = `
.cph{--dx:18px;--dy:10px;--s:.85}
@keyframes cph-1{0%{opacity:0;transform:translateX(var(--dx))}4%,29%{opacity:1;transform:none}33%,100%{opacity:0;transform:translateX(calc(var(--dx)*-1))}}
@keyframes cph-2{0%,31%{opacity:0;transform:translateX(var(--dx))}35%,63%{opacity:1;transform:none}67%,100%{opacity:0;transform:translateX(calc(var(--dx)*-1))}}
@keyframes cph-3{0%,65%{opacity:0;transform:translateX(var(--dx))}69%,96%{opacity:1;transform:none}100%{opacity:0;transform:none}}
@keyframes cph-pick1{0%,18%{background:transparent;border-color:rgba(255,255,255,.16)}21%,100%{background:rgba(6,169,105,.25);border-color:#06A969}}
@keyframes cph-pick2{0%,43%{background:transparent}46%,100%{background:#06A969}}
@keyframes cph-pick3{0%,54%{background:transparent;border-color:rgba(255,255,255,.16)}57%,100%{background:#06A969;border-color:#06A969}}
@keyframes cph-tap1{0%,10%{opacity:0;transform:translate(22px,46px)}16%{opacity:1;transform:none}18%{opacity:1;transform:scale(.7)}21%{opacity:1;transform:none}26%,100%{opacity:0;transform:none}}
@keyframes cph-tap2{0%,36%{opacity:0;transform:translate(26px,40px)}41%{opacity:1;transform:none}43%{opacity:1;transform:scale(.7)}46%{opacity:1;transform:none}49%,100%{opacity:0;transform:none}}
@keyframes cph-tap3{0%,48%{opacity:0;transform:translate(-20px,-34px)}52%{opacity:1;transform:none}54%{opacity:1;transform:scale(.7)}57%{opacity:1;transform:none}61%,100%{opacity:0;transform:none}}
@keyframes cph-pop{0%,68%{transform:scale(.4)}73%{transform:scale(1.14)}77%,100%{transform:none}}
@keyframes cph-draw{0%,71%{stroke-dashoffset:24}78%,100%{stroke-dashoffset:0}}
@keyframes cph-ring{0%,72%{opacity:0;transform:scale(1)}74%{opacity:.6}88%,100%{opacity:0;transform:scale(2.1)}}
@keyframes cph-up{0%,74%{opacity:0;transform:translateY(var(--dy))}79%,100%{opacity:1;transform:none}}
@keyframes cph-l1{0%,4%{opacity:0;transform:translateY(var(--dy)) scale(var(--s))}8%,28%{opacity:1;transform:none}32%,100%{opacity:0;transform:none}}
@keyframes cph-l2{0%,36%{opacity:0;transform:translateY(var(--dy)) scale(var(--s))}40%,62%{opacity:1;transform:none}66%,100%{opacity:0;transform:none}}
@keyframes cph-l3{0%,74%{opacity:0;transform:translateY(var(--dy)) scale(var(--s))}79%,95%{opacity:1;transform:none}99%,100%{opacity:0;transform:none}}
@keyframes cph-float{0%,100%{transform:none}50%{transform:translateY(-10px)}}
${NAMES.map((n) => `.cph-${n}{animation:cph-${n} ${LOOP} ease infinite}`).join('')}
.cph-draw{stroke-dasharray:24}
.cph-float{animation:cph-float 5s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){
.cph{--dx:0px;--dy:0px;--s:1}
.cph-float,.cph-pop,.cph-draw{animation:none}
.cph-tap1,.cph-tap2,.cph-tap3,.cph-ring{animation:none;opacity:0}
/* index.css cuts every animation short for reduced motion; the fades here are allowed to run */
${FADES.map((n) => `.cph .cph-${n}`).join(',')}{animation-duration:${LOOP}!important;animation-iteration-count:infinite!important}}
`;

export const PhoneFrame = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto rounded-[2.3rem] bg-[#070b0a] p-[7px] ring-1 ring-white/10 shadow-[0_30px_70px_-20px_hsl(158_64%_30%/0.55)] ${className}`}>
    <div className="relative aspect-[600/1167] overflow-hidden rounded-[1.85rem] bg-[#111a17] text-left text-white">
      {children}
      <span className="absolute left-1/2 top-2 h-[18px] w-[64px] -translate-x-1/2 rounded-full bg-[#070b0a]" />
    </div>
  </div>
);

const OPTIONS = ['Planning for retirement', 'Building wealth for my family', 'Both', 'Not sure yet'];
const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);
const SCREEN = 'absolute inset-0 flex flex-col px-4 pt-12';

/** Fingertip that glides in and taps */
const Tap = ({ n, className }: { n: 1 | 2 | 3; className: string }) => (
  <span className={`cph-tap${n} absolute z-10 h-7 w-7 rounded-full border-2 border-white/80 bg-white/35 shadow-lg ${className}`} />
);

/** Label popping out beside the phone */
const Label = ({ n, className, children }: { n: 1 | 2 | 3; className: string; children: React.ReactNode }) => (
  <span className={`cph-l${n} absolute z-20 whitespace-nowrap rounded-xl border border-primary/30 bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-[0_12px_30px_-12px_rgba(0,0,0,.5)] sm:text-sm ${className}`}>
    <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary align-middle" />
    {children}
  </span>
);

/** The looping booking story */
const CompassPhone = ({ className = '' }: { className?: string }) => (
  <div aria-hidden="true" className={`cph cph-float relative mx-auto ${className}`}>
    <style>{CSS}</style>
    <Label n={1} className="-left-12 bottom-[13%] sm:-left-24">3 short questions</Label>
    <Label n={2} className="-right-12 bottom-[13%] sm:-right-24">You choose the time</Label>
    <Label n={3} className="-left-12 bottom-[14%] sm:-left-24">A 5-minute intro call</Label>
    <PhoneFrame>
      <div className={`cph-1 ${SCREEN}`}>
        <div className="flex gap-1.5">
          <span className="h-1.5 w-2 rounded-full bg-[#06A969]" /><span className="h-1.5 w-2 rounded-full bg-[#06A969]" /><span className="h-1.5 w-6 rounded-full bg-[#06A969]" />
        </div>
        <p className="mt-4 text-[17px] font-bold leading-snug">What is your primary focus?</p>
        <div className="mt-4 grid gap-2">
          {OPTIONS.map((o, i) => (
            <span key={o} className={`relative rounded-lg border border-white/15 px-3 py-2.5 text-[11px] ${i === 0 ? 'cph-pick1' : ''}`}>
              {o}
              {i === 0 && <Tap n={1} className="right-4 top-1/2 -mt-1" />}
            </span>
          ))}
        </div>
      </div>

      <div className={`cph-2 ${SCREEN}`}>
        <p className="text-[17px] font-bold">Pick a time</p>
        <p className="mt-3 text-[11px] text-white/60">Choose a day</p>
        <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-center text-[10px]">
          {DAYS.map((d) => (
            <span key={d} className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-md ${d < 9 ? 'text-white/25' : ''} ${d === 16 ? 'cph-pick2 font-bold' : ''}`}>
              {d}
              {d === 16 && <Tap n={2} className="left-2 top-2.5" />}
            </span>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-white/60">Choose a time</p>
        <div className="mt-2 grid grid-cols-2 gap-2 text-center text-[11px]">
          {['10:00 AM', '11:00 AM', '3:00 PM', '5:00 PM'].map((t, i) => (
            <span key={t} className={`relative rounded-lg border border-white/15 py-2 ${i === 1 ? 'cph-pick3' : ''}`}>
              {t}
              {i === 1 && <Tap n={3} className="right-2 top-1/2" />}
            </span>
          ))}
        </div>
      </div>

      <div className={`cph-3 ${SCREEN} items-center justify-center pb-10 pt-0 text-center`}>
        <span className="relative h-16 w-16">
          <span className="cph-ring absolute inset-0 rounded-full border-2 border-[#06A969]" />
          <span className="cph-pop absolute inset-0 flex items-center justify-center rounded-full bg-[#06A969]">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path className="cph-draw" d="M20 6 9 17l-5-5" />
            </svg>
          </span>
        </span>
        <p className="mt-5 text-[18px] font-bold leading-snug">Your Compass call is booked</p>
        <div className="cph-up">
          <p className="mt-3 rounded-lg bg-white/[0.07] px-3 py-2 text-[12px]">The 16th, around 11:00 AM</p>
          <p className="mt-3 text-[11px] text-white/60">We will call you.</p>
        </div>
      </div>
    </PhoneFrame>
  </div>
);

/** Still Compass dashboard screen, for the preview card */
export const CompassStill = () => (
  <div aria-hidden="true" className={SCREEN}>
    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#3ddc97]"><Compass className="h-3 w-3" /> Vinca Wealth</span>
    <p className="mt-3 text-[30px] font-extrabold leading-none">Compass.</p>
    <p className="mt-3 text-[12px] leading-snug text-white/70">One-to-one retirement goal conversations.</p>
    <span className="mt-4 self-start rounded-full bg-[#06A969] px-4 py-2 text-[11px] font-semibold">Book a Compass call</span>
    <div className="mt-6 grid gap-3 rounded-xl bg-[#0D2818] p-3.5">
      {['Your contact person at Vinca', 'Regular check-ins on your mutual funds', 'Answers to your questions'].map((t) => (
        <span key={t} className="flex items-start gap-2 text-[11px] leading-snug">
          <span className="mt-px flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-[#06A969]"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>{t}
        </span>
      ))}
    </div>
  </div>
);

export default CompassPhone;
