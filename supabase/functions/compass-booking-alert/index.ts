// compass-booking-alert: a new Compass booking becomes a Zoho CRM task
// ("Compass intro call: <name>"), linked to the client's Zoho contact.
// A Zoho workflow rule emails each new task to the wealth manager.
//
// A booking made without signing in has no contact yet: it is found in Zoho by
// email, or created with the phone number and ad details.
//
// Called by the database (trigger on consultation_bookings) with { booking_id }.
// It reads the booking itself with the service key, and does nothing for a
// booking that already has a task, so calling it twice cannot duplicate tasks.
// Single file on purpose: it can be pasted into the Supabase dashboard editor.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ZOHO_API = Deno.env.get("ZOHO_API_DOMAIN") || "https://www.zohoapis.in";

/** Read or update rows through the database API with the service key */
async function db(path: string, init: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function zohoToken(): Promise<string> {
  const accounts = ZOHO_API.replace("www.zohoapis", "accounts.zoho");
  const res = await fetch(`${accounts}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: Deno.env.get("ZOHO_REFRESH_TOKEN")!,
      client_id: Deno.env.get("ZOHO_CLIENT_ID")!,
      client_secret: Deno.env.get("ZOHO_CLIENT_SECRET")!,
      grant_type: "refresh_token",
    }).toString(),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`Zoho token: ${JSON.stringify(data)}`);
  return data.access_token;
}

const niceDate = (iso: string) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
  });

type Row = Record<string, any>; // deno-lint-ignore-line no-explicit-any

/** The Zoho contact of someone who booked without signing in: found by email, or created */
async function publicContact(booking: Row, token: string): Promise<string | null> {
  const ad: Row = booking.attribution || {};
  const india = (iso: string) =>
    new Date(new Date(iso).getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 19) + "+05:30";
  const details: Row = {
    Phone: booking.phone,
    Lead_Source: "Consultation CTA",
    UTM_Source: ad.utm_source,
    UTM_Medium: ad.utm_medium,
    UTM_Campaign: ad.utm_campaign,
    UTM_Term: ad.utm_term,
    UTM_Content: ad.utm_content,
    Google_Click_ID: ad.gclid || ad.gbraid || ad.wbraid,
    Meta_Click_ID: ad.fbclid,
    Meta_Click_Time: ad.fbclid_at && !Number.isNaN(Date.parse(ad.fbclid_at)) ? india(ad.fbclid_at) : undefined,
    Landing_Page: ad.landing_page,
  };
  const zoho = async (method: string, path: string, data?: Row) => {
    const res = await fetch(`${ZOHO_API}/crm/v8/${path}`, {
      method,
      headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
      ...(data ? { body: JSON.stringify({ data: [data] }) } : {}),
    });
    const raw = await res.text(); // 204 with no body when nothing is found
    if (!res.ok) throw new Error(`Zoho contact ${res.status}: ${raw}`);
    return raw ? JSON.parse(raw) : null;
  };

  const found = await zoho("GET", `Contacts/search?email=${encodeURIComponent(booking.email)}&fields=id,${Object.keys(details).join(",")}`);
  const existing: Row | undefined = found?.data?.[0];
  // Only fill what is empty: never overwrite what the team already has
  const fill = Object.fromEntries(Object.entries(details).filter(([key, value]) => value && !existing?.[key]));
  if (existing) {
    if (Object.keys(fill).length) await zoho("PUT", `Contacts/${existing.id}`, fill);
    return existing.id;
  }

  const [first, ...rest] = String(booking.full_name).trim().split(/\s+/);
  const created = await zoho("POST", "Contacts", {
    First_Name: rest.length ? first : "",
    Last_Name: rest.length ? rest.join(" ") : first,
    Email: booking.email,
    User_Type: "Basic",
    Description: "Booked a Compass call on vincawealth.com without signing in",
    ...fill,
  });
  const row = created?.data?.[0];
  if (row?.code !== "SUCCESS") throw new Error(`Zoho contact: ${JSON.stringify(created)}`);
  return row.details.id;
}

serve(async (req) => {
  let bookingId = "";
  try {
    ({ booking_id: bookingId } = await req.json());
    if (!bookingId) return json({ success: false, error: "Missing booking_id" }, 400);

    const [booking] = await db(
      `consultation_bookings?id=eq.${encodeURIComponent(bookingId)}&select=*`,
    );
    if (!booking) return json({ success: false, error: "Booking not found" }, 404);
    if (booking.zoho_task_id) return json({ success: true, skipped: "task already created" });

    const [profile] = booking.user_id
      ? await db(`profiles?id=eq.${booking.user_id}&select=zoho_contact_id,lead_source,utm_source`)
      : [null];
    // The Compass answers are a bonus: the alert must not fail without them
    const [lead] = booking.answers ? [booking.answers] : !booking.user_id ? [null] : await db(
      `elevate_leads?user_id=eq.${booking.user_id}&select=investable_amount,concern,focus&order=created_at.desc&limit=1`,
    ).catch((e) => { console.error("Compass answers not read:", e); return [null]; });

    const when = `${niceDate(booking.preferred_date)}, around ${booking.preferred_time_slot}`;
    const description = [
      `Compass intro call requested on vincawealth.com`,
      ``,
      `Name: ${booking.full_name}`,
      `Phone: ${booking.phone || "-"}`,
      `Email: ${booking.email}`,
      `Wants a call: ${when}`,
      ``,
      `Investable amount: ${lead?.investable_amount || "-"}`,
      `Main concern: ${lead?.concern || "-"}`,
      `Focus: ${lead?.focus || "-"}`,
      booking.additional_info ? `Notes from client: ${booking.additional_info}` : "",
      profile?.utm_source || booking.attribution?.utm_source
        ? `Came from: ${profile?.utm_source || booking.attribution.utm_source}` : "",
      ``,
      `Next: call them, explain Vinca briefly, and agree a time for the Compass meeting.`,
    ].filter((line) => line !== "").join("\n");

    const task: Record<string, unknown> = {
      Subject: `Compass intro call: ${booking.full_name} (${when})`,
      Due_Date: booking.preferred_date,
      Status: "Not Started",
      Priority: "High",
      Description: description,
    };

    const token = await zohoToken();
    let contactId = profile?.zoho_contact_id || booking.zoho_contact_id || null;
    if (!contactId && !booking.user_id) {
      // The alert must go out even if the contact step fails
      contactId = await publicContact(booking, token)
        .catch((e) => { console.error("Contact not linked:", e); return null; });
      if (contactId) {
        await db(`consultation_bookings?id=eq.${bookingId}`, {
          method: "PATCH",
          body: JSON.stringify({ zoho_contact_id: contactId }),
        });
      }
    }
    if (contactId) task.Who_Id = { id: contactId };
    const res = await fetch(`${ZOHO_API}/crm/v8/Tasks`, {
      method: "POST",
      headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ data: [task], trigger: ["workflow"] }),
    });
    const result = await res.json();
    const row = result?.data?.[0];
    if (!res.ok || row?.code !== "SUCCESS") throw new Error(`Zoho task: ${JSON.stringify(result)}`);

    await db(`consultation_bookings?id=eq.${bookingId}`, {
      method: "PATCH",
      body: JSON.stringify({ zoho_task_id: row.details.id, zoho_alert_status: "task_created", zoho_alert_at: new Date().toISOString() }),
    });
    return json({ success: true, task_id: row.details.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("compass-booking-alert error:", message);
    if (bookingId) {
      await db(`consultation_bookings?id=eq.${bookingId}`, {
        method: "PATCH",
        body: JSON.stringify({ zoho_alert_status: `failed: ${message.slice(0, 300)}`, zoho_alert_at: new Date().toISOString() }),
      }).catch(() => undefined);
    }
    return json({ success: false, error: message }, 500);
  }
});
