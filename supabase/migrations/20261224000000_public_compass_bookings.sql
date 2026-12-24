-- Compass bookings without signing in (vincawealth.com/compass).
-- Safe to run more than once. Run this before adding the edge functions.

-- A booking may now have no account yet. The browser still can't write one
-- itself: the insert policy needs auth.uid() = user_id, so only the edge
-- function "compass-public-booking" (service key) can save it.
alter table public.consultation_bookings
  alter column user_id drop not null;

alter table public.consultation_bookings
  add column if not exists answers         jsonb,
  add column if not exists attribution     jsonb,
  add column if not exists consent_at      timestamptz,
  add column if not exists zoho_contact_id text,
  add column if not exists ip_hash         text;

create index if not exists consultation_bookings_email_idx
  on public.consultation_bookings (lower(email));
create index if not exists consultation_bookings_created_idx
  on public.consultation_bookings (created_at desc);

-- When someone who booked signs in for the first time with the same email:
-- the booking joins their account, and their profile takes over the Zoho
-- contact made for the booking, so no second contact is created and the phone
-- number they gave is kept. Runs when the website starts the Zoho sync of a
-- new account (zoho_sync_status: waiting_lead_source -> pending).
create or replace function public.claim_public_compass_bookings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  booking record;
begin
  if new.email is null then
    return new;
  end if;

  select b.phone, b.zoho_contact_id into booking
  from public.consultation_bookings b
  where b.user_id is null
    and lower(b.email) = lower(new.email)
    and b.created_at > now() - interval '90 days'
  order by (b.zoho_contact_id is not null) desc, b.created_at desc
  limit 1;

  if not found then
    return new;
  end if;

  update public.consultation_bookings
  set user_id = new.id
  where user_id is null and lower(email) = lower(new.email);

  new.phone := coalesce(nullif(new.phone, ''), booking.phone);

  -- Referred sign-ups still go through the normal contact step, which also
  -- records the referral (it finds the same contact by email)
  if booking.zoho_contact_id is not null
     and new.zoho_contact_id is null
     and new.pending_referral_code is null then
    new.zoho_contact_id  := booking.zoho_contact_id;
    new.zoho_sync_status := 'synced';
  end if;

  return new;
exception when others then
  -- Never stop a sign-up because of this
  raise warning 'claim_public_compass_bookings: %', sqlerrm;
  return new;
end;
$$;

-- "a_" so it runs before the other triggers on profiles
drop trigger if exists a_claim_public_compass_bookings on public.profiles;
create trigger a_claim_public_compass_bookings
  before update on public.profiles
  for each row
  when (old.zoho_sync_status = 'waiting_lead_source' and new.zoho_sync_status = 'pending')
  execute function public.claim_public_compass_bookings();

revoke execute on function public.claim_public_compass_bookings() from public, anon, authenticated;
