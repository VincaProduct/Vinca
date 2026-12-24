// compass-public-booking: saves a Compass call booked without signing in
// (vincawealth.com/compass). It checks every field, limits repeats, and saves
// with the service key. Saving fires the same database trigger as a signed-in
// booking, so "compass-booking-alert" then creates the Zoho contact and task.
// Single file on purpose: it can be pasted into the Supabase dashboard editor.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const ORIGINS = ["https://vincawealth.com", "https://www.vincawealth.com"];
const SLOTS = ["9:00 AM", "10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
const ATTRIBUTION_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "gclid", "gbraid", "wbraid", "fbclid", "landing_page", "ad_click_at", "fbclid_at",
];
const DAY = 24 * 60 * 60 * 1000;
// Bookings allowed per person, per connection, and in all (a flood of fake ones)
const LIMITS = { emailPerDay: 3, ipPerHour: 5, allPerHour: 40 };

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";

/** Bookable: tomorrow (India time) up to 90 days ahead, never a Sunday */
const dateOk = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const day = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== iso || day.getUTCDay() === 0) return false;
  const todayIndia = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const ahead = (day.getTime() - new Date(`${todayIndia}T00:00:00Z`).getTime()) / DAY;
  return ahead >= 1 && ahead <= 90;
};

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

/** How many bookings match, up to `max` */
const countSince = async (filter: string, sinceMs: number, max: number) => {
  const since = encodeURIComponent(new Date(Date.now() - sinceMs).toISOString());
  const res = await db(`consultation_bookings?select=id&created_at=gte.${since}${filter}&limit=${max}`);
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  return ((await res.json()) as unknown[]).length;
};

const hash = async (value: string) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${value}|${SERVICE_KEY}`));
  return [...new Uint8Array(bytes)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
};

serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers = {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Vary": "Origin",
    "Content-Type": "application/json",
  };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply({ success: false, error: "Not allowed" }, 405);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return reply({ success: false, error: "Invalid request" }, 400);

    const booking = {
      id: text(body.booking_id, 36).toLowerCase(),
      full_name: text(body.full_name, 100),
      email: text(body.email, 200).toLowerCase(),
      phone: text(body.phone, 20),
      preferred_date: text(body.preferred_date, 10),
      preferred_time_slot: text(body.preferred_time_slot, 10),
    };
    const digits = booking.phone.replace(/\D/g, "").length;
    const problem =
      !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(booking.id) ? "booking_id"
      : booking.full_name.length < 2 || /https?:|www\./i.test(booking.full_name) ? "full_name"
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email) ? "email"
      : !/^[+\d\s().-]+$/.test(booking.phone) || digits < 10 || digits > 15 ? "phone"
      : !dateOk(booking.preferred_date) ? "preferred_date"
      : !SLOTS.includes(booking.preferred_time_slot) ? "preferred_time_slot"
      : body.consent !== true ? "consent"
      : "";
    if (problem) return reply({ success: false, error: `Please check: ${problem}` }, 400);

    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const ipHash = ip ? await hash(ip) : null;
    const [byEmail, byIp, all] = await Promise.all([
      countSince(`&email=eq.${encodeURIComponent(booking.email)}`, DAY, LIMITS.emailPerDay),
      ipHash ? countSince(`&ip_hash=eq.${ipHash}`, DAY / 24, LIMITS.ipPerHour) : 0,
      countSince("&ip_hash=not.is.null", DAY / 24, LIMITS.allPerHour),
    ]);
    if (byEmail >= LIMITS.emailPerDay || byIp >= LIMITS.ipPerHour || all >= LIMITS.allPerHour) {
      console.warn("Booking limit reached", { byEmail, byIp, all });
      return reply({ success: false, error: "Too many bookings. Please try again later." }, 429);
    }

    const answers = {
      investable_amount: text(body.answers?.investable_amount, 120),
      concern: text(body.answers?.concern, 120),
      focus: text(body.answers?.focus, 120),
    };
    const attribution: Record<string, string> = {};
    for (const key of ATTRIBUTION_KEYS) {
      const value = text(body.attribution?.[key], 255);
      if (value) attribution[key] = value;
    }

    const res = await db("consultation_bookings", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        ...booking,
        consultation_type: "compass_call",
        status: "pending",
        answers,
        attribution: Object.keys(attribution).length ? attribution : null,
        consent_at: new Date().toISOString(),
        ip_hash: ipHash,
      }),
    });
    // 409: this same booking was already saved (a retry), so it is booked
    if (!res.ok && res.status !== 409) throw new Error(`Database ${res.status}: ${await res.text()}`);
    return reply({ success: true });
  } catch (err) {
    console.error("compass-public-booking error:", err instanceof Error ? err.message : err);
    return reply({ success: false, error: "Booking not saved" }, 500);
  }
});
