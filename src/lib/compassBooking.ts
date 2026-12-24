import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { readAttribution } from '@/lib/adAttribution';
import { trackEvent } from '@/lib/tracking';
import { BELOW_MINIMUM, type CompassAnswers } from '@/content/compass';

/**
 * Only vincawealth.com saves real bookings. Everywhere else (localhost, deploy
 * previews) a booking is a rehearsal: nothing reaches the database, Zoho or
 * the team. The test sites share the live database, so this matters.
 */
export const isLiveSite = () => /^(www\.)?vincawealth\.com$/.test(window.location.hostname);

export interface CompassBooking {
  name: string;
  email: string;
  phone: string;
  date: Date;
  slot: string;
  notes: string;
  answers: CompassAnswers;
}

/** The three answers of a signed-in visitor, kept even if they stop before booking */
export const saveCompassAnswers = async (userId: string, answers: CompassAnswers) => {
  if (!isLiveSite()) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('elevate_leads').insert({
    user_id: userId,
    investable_amount: answers.investable_amount,
    concern: answers.concern || null,
    focus: answers.focus || null,
    eligible: answers.investable_amount !== BELOW_MINIMUM,
  });
  if (error) console.error('Compass answers not saved:', error);
};

/** Saves the booking, or throws. Counts it once, and only after it is saved. */
export const submitCompassBooking = async (booking: CompassBooking, userId?: string) => {
  // randomUUID needs https, which a phone opening the local draft doesn't have
  const id = isLiveSite() ? crypto.randomUUID() : 'test-booking';
  const preferredDate = format(booking.date, 'yyyy-MM-dd');

  if (!isLiveSite()) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    console.info('[Compass] Test booking, nothing was saved or sent');
  } else if (userId) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('consultation_bookings').insert({
      id, user_id: userId, full_name: booking.name, email: booking.email, phone: booking.phone,
      preferred_date: preferredDate, preferred_time_slot: booking.slot,
      consultation_type: 'compass_call', additional_info: booking.notes || null, status: 'pending',
    });
    if (error) throw error;
    await supabase.from('profiles').update({ phone: booking.phone }).eq('id', userId);
  } else {
    // Not signed in: the browser can't write to the bookings table, so a server
    // function checks the details, limits repeats and saves the booking
    const { data, error } = await supabase.functions.invoke('compass-public-booking', {
      body: {
        booking_id: id, full_name: booking.name, email: booking.email, phone: booking.phone,
        preferred_date: preferredDate, preferred_time_slot: booking.slot,
        answers: booking.answers, consent: true, attribution: readAttribution(),
      },
    });
    if (error || !data?.success) throw error || new Error(data?.error || 'Booking not saved');
  }

  // Google Ads / GA4 / Meta: no name, email or phone
  trackEvent('compass_booking', { event_id: id });
};
