-- Compass booking -> Zoho CRM task (emailed to the wealth manager by a Zoho workflow rule).
-- Deploy the edge function "compass-booking-alert" first, then run this.

-- Where each booking's alert stands (shown in Bookings Management)
alter table public.consultation_bookings
  add column if not exists zoho_task_id      text,
  add column if not exists zoho_alert_status text,
  add column if not exists zoho_alert_at     timestamptz;

create or replace function public.alert_compass_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform net.http_post(
    url     := 'https://xmmyjphoaqazwlifehxs.supabase.co/functions/v1/compass-booking-alert',
    headers := jsonb_build_object(
      'Content-Type',  'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtbXlqcGhvYXFhendsaWZlaHhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1MTY4NjMsImV4cCI6MjA2NDA5Mjg2M30.E7O_Q0Zcz0S-6ERl0JE-6SUth-lMLMbzTNGrdhDq_1k'
    ),
    body    := jsonb_build_object('booking_id', new.id)
  );
  return new;
end;
$$;

drop trigger if exists on_compass_booking_alert on public.consultation_bookings;
create trigger on_compass_booking_alert
  after insert on public.consultation_bookings
  for each row execute function public.alert_compass_booking();
