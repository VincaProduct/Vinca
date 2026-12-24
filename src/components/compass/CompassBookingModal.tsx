import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, ArrowRight, CalendarDays, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { BELOW_MINIMUM, COMPASS_QUESTIONS, COMPASS_SLOTS, type CompassAnswers } from '@/content/compass';
import { isLiveSite, saveCompassAnswers, submitCompassBooking } from '@/lib/compassBooking';

type Step = 0 | 1 | 2 | 'start-small' | 'time' | 'details' | 'booked';

const NO_ANSWERS: CompassAnswers = { investable_amount: '', concern: '', focus: '' };
const LABEL = 'mb-1.5 block text-sm font-medium text-foreground';

/**
 * Booking a Compass call: three questions, a time, then contact details. Used
 * by the public page (no sign-in) and by the dashboard (details filled in).
 */
const CompassBookingModal = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(0);
  const [answers, setAnswers] = useState<CompassAnswers>(NO_ANSWERS);
  const [date, setDate] = useState<Date>();
  const [slot, setSlot] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  // Each opening starts a new booking; typed contact details are kept
  useEffect(() => {
    if (!open) return;
    setStep(0); setAnswers(NO_ANSWERS); setDate(undefined); setSlot('');
    setNotes(''); setConsent(false); setFailed(false);
  }, [open]);

  useEffect(() => {
    if (!user) return;
    setEmail(user.email || '');
    supabase.from('profiles').select('full_name, email, phone').eq('id', user.id).single().then(({ data }) => {
      if (!data) return;
      setName((v) => v || data.full_name || '');
      setPhone((v) => v || data.phone || '');
      if (data.email) setEmail(data.email);
    });
  }, [user]);

  const answer = (index: 0 | 1 | 2, value: string) => {
    const next = { ...answers, [COMPASS_QUESTIONS[index].key]: value };
    setAnswers(next);
    if (index === 0 && value === BELOW_MINIMUM) {
      setStep('start-small');
      return;
    }
    if (index === 2) {
      if (user) saveCompassAnswers(user.id, next);
      setStep('time');
      return;
    }
    setStep((index + 1) as Step);
  };

  const back = () => {
    if (step === 'details') setStep('time');
    else if (step === 'time') setStep(2);
    else if (step === 2) setStep(1);
    else setStep(0);
  };

  // Earliest day is tomorrow, so the team has time to prepare
  const tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Same limits as the server function: 90 days ahead, no Sundays
  const lastDay = new Date(tomorrow);
  lastDay.setDate(lastDay.getDate() + 89);

  const phoneDigits = phone.replace(/\D/g, '');
  const phoneOk = phoneDigits.length >= 10 && phoneDigits.length <= 15;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const ready = !!name.trim() && phoneOk && emailOk && consent && !saving;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || !date || !slot) return;
    setSaving(true);
    setFailed(false);
    try {
      await submitCompassBooking(
        { name: name.trim(), email: email.trim(), phone: phone.trim(), date, slot, notes: notes.trim(), answers },
        user?.id,
      );
      setStep('booked');
    } catch (error) {
      console.error('Compass booking not saved:', error);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const signIn = () => {
    localStorage.setItem('redirect_after_login', '/dashboard');
    sessionStorage.setItem('auth_context_booked', 'true');
    navigate('/auth');
  };

  const progress = typeof step === 'number' ? step : step === 'time' ? 3 : step === 'details' ? 4 : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl p-5 sm:p-8 [&>button:last-child]:hidden">
        <div className="flex min-h-9 items-center gap-3">
          {progress !== null && progress > 0 && (
            <button type="button" onClick={back} aria-label="Back" className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          {progress !== null && (
            <div className="flex flex-1 gap-1.5" role="img" aria-label={`Step ${progress + 1} of 5`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= progress ? 'bg-primary' : 'bg-muted'}`} />
              ))}
            </div>
          )}
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="-mr-2 ml-auto flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        {typeof step === 'number' && (
          <div>
            <DialogTitle className="text-xl font-bold leading-snug sm:text-2xl">{COMPASS_QUESTIONS[step].question}</DialogTitle>
            <DialogDescription className="mt-1">Question {step + 1} of 3</DialogDescription>
            <div className="mt-5 grid gap-3">
              {COMPASS_QUESTIONS[step].options.map((option) => (
                <button key={option} type="button" onClick={() => answer(step, option)}
                  className="group flex min-h-[54px] items-center justify-between gap-3 rounded-xl border-2 border-border bg-card px-4 py-3 text-left text-[15px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:border-primary focus-visible:outline-none">
                  {option}
                  <ArrowRight className="h-4 w-4 flex-shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'start-small' && (
          <div className="text-center">
            <DialogTitle className="text-xl font-bold leading-snug sm:text-2xl">Start with your own numbers</DialogTitle>
            <DialogDescription className="mt-2 text-[15px] leading-relaxed">
              The Financial Freedom Calculator shows where your retirement stands in 2 minutes. You can still book a call.
            </DialogDescription>
            <div className="mt-6 grid gap-3">
              <Button asChild size="lg" className="h-auto min-h-[52px] text-base">
                <Link to={user ? '/dashboard/ffr' : '/financial-freedom-calculator'}>Open the Financial Freedom Calculator</Link>
              </Button>
              <Button type="button" size="lg" variant="outline" className="h-auto min-h-[52px] text-base" onClick={() => setStep(1)}>
                Continue booking a call
              </Button>
            </div>
          </div>
        )}

        {step === 'time' && (
          <div>
            <DialogTitle className="text-xl font-bold sm:text-2xl">Pick a time</DialogTitle>
            <DialogDescription className="mt-1">Monday to Saturday. We will call you around the time you choose.</DialogDescription>
            <Calendar mode="single" selected={date} onSelect={setDate} disabled={[{ before: tomorrow }, { after: lastDay }, { dayOfWeek: [0] }]} defaultMonth={tomorrow}
              className="mt-3 flex justify-center rounded-xl border border-border p-2 sm:p-3" />
            <p className="mb-2 mt-5 text-sm font-medium text-foreground">Time (India)</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {COMPASS_SLOTS.map((s) => (
                <button key={s} type="button" onClick={() => setSlot(s)} aria-pressed={slot === s}
                  className={`min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${slot === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary'}`}>
                  {s}
                </button>
              ))}
            </div>
            <Button type="button" size="lg" className="mt-6 h-auto min-h-[52px] w-full text-base" disabled={!date || !slot} onClick={() => setStep('details')}>
              Continue
            </Button>
          </div>
        )}

        {step === 'details' && date && (
          <form onSubmit={submit}>
            <DialogTitle className="text-xl font-bold sm:text-2xl">Your details</DialogTitle>
            <DialogDescription className="mt-2 flex items-center gap-2 font-medium text-foreground">
              <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
              {format(date, 'EEEE, d MMMM')}, around {slot}
            </DialogDescription>
            <div className="mt-5 grid gap-4">
              <div>
                <label htmlFor="cb-name" className={LABEL}>Full name</label>
                <Input id="cb-name" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="h-12 text-base" />
              </div>
              <div>
                <label htmlFor="cb-phone" className={LABEL}>Phone number</label>
                <Input id="cb-phone" type="tel" autoComplete="tel" required maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="We will call you on this number" className="h-12 text-base" />
                {phone && !phoneOk && <p className="mt-1 text-xs text-muted-foreground">Enter at least 10 digits.</p>}
              </div>
              <div>
                <label htmlFor="cb-email" className={LABEL}>Email</label>
                <Input id="cb-email" type="email" autoComplete="email" required maxLength={200} value={email} disabled={!!user} onChange={(e) => setEmail(e.target.value)} className="h-12 text-base" />
              </div>
              {user && (
                <div>
                  <label htmlFor="cb-notes" className={LABEL}>Anything specific? (optional)</label>
                  <Textarea id="cb-notes" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} className="text-base" />
                </div>
              )}
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[hsl(var(--primary))]" />
                <span>
                  I agree that Vinca may use these details to call and email me about this booking, as described in the{' '}
                  <a href="/privacy-policy" target="_blank" rel="noopener" className="font-medium text-foreground underline">Privacy Policy</a>.
                </span>
              </label>
            </div>
            {failed && (
              <p role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-foreground">
                Your booking was not saved. Please try again, or write to support@vincawealth.com.
              </p>
            )}
            <Button type="submit" size="lg" className="mt-5 h-auto min-h-[52px] w-full text-base" disabled={!ready}>
              {saving ? 'Booking...' : 'Book my Compass call'}
            </Button>
          </form>
        )}

        {step === 'booked' && date && (
          <div className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <DialogTitle className="mt-4 text-xl font-bold sm:text-2xl">Your Compass call is booked</DialogTitle>
            <DialogDescription className="mt-2 text-[15px] leading-relaxed">
              We will call {phone} on <strong className="text-foreground">{format(date, 'EEEE, d MMMM')}, around {slot}</strong>.
            </DialogDescription>
            {!isLiveSite() && (
              <p className="mt-4 rounded-lg border border-dashed border-border bg-muted p-2.5 text-xs text-muted-foreground">
                Test version: nothing was saved, and no one was alerted.
              </p>
            )}
            <div className="mt-6 grid gap-2">
              {user ? (
                <Button type="button" size="lg" className="min-h-[52px] text-base" onClick={() => onOpenChange(false)}>Done</Button>
              ) : (
                <>
                  <Button type="button" size="lg" className="h-auto min-h-[52px] whitespace-normal text-base" onClick={signIn}>Sign in with Google to see your dashboard</Button>
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Not now</Button>
                </>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CompassBookingModal;
