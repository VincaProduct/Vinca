-- The Compass eligibility answers (investable amount, concern, focus).
-- The website has been saving them here, but the table was never created on
-- the live database, so they were lost. Safe to run more than once.
create table if not exists public.elevate_leads (
  id                uuid        default gen_random_uuid() primary key,
  user_id           uuid        references public.profiles(id) on delete set null,
  investable_amount text        not null,
  concern           text,
  focus             text,
  eligible          boolean     not null,
  ffr_score         numeric,
  created_at        timestamptz default now() not null
);

alter table public.elevate_leads enable row level security;

drop policy if exists "Users can insert their own lead" on public.elevate_leads;
create policy "Users can insert their own lead"
  on public.elevate_leads for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Super admins can read leads" on public.elevate_leads;
create policy "Super admins can read leads"
  on public.elevate_leads for select to authenticated
  using (public.has_role(auth.uid(), 'super_admin'));

create index if not exists elevate_leads_user_created_idx
  on public.elevate_leads (user_id, created_at desc);

-- Resend the Zoho alert for bookings whose alert failed
select net.http_post(
  url     := 'https://xmmyjphoaqazwlifehxs.supabase.co/functions/v1/compass-booking-alert',
  headers := jsonb_build_object(
    'Content-Type',  'application/json',
    'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtbXlqcGhvYXFhendsaWZlaHhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1MTY4NjMsImV4cCI6MjA2NDA5Mjg2M30.E7O_Q0Zcz0S-6ERl0JE-6SUth-lMLMbzTNGrdhDq_1k'
  ),
  body    := jsonb_build_object('booking_id', id)
) as request_id
from public.consultation_bookings
where zoho_alert_status like 'failed%';
