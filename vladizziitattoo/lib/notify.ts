// Email notifications for new booking requests, sent through Resend's API
// (https://resend.com/docs/api-reference/emails/send-email).
//
// Settings (in .env locally, and in Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY        API key from https://resend.com/api-keys
//   BOOKING_NOTIFY_EMAIL  Where new requests are sent (Vlada's inbox)
//   BOOKING_FROM_EMAIL    Optional sender, e.g. "Vladizzii Tattoo <booking@vladizzii.com>".
//                         Must use a domain verified in Resend. Until the domain is
//                         verified, leave it unset: Resend's test sender is used, which
//                         can only deliver to the email you signed up to Resend with.
//
// If RESEND_API_KEY or BOOKING_NOTIFY_EMAIL is missing, no email is sent and
// bookings still work; the request just waits in the admin panel.

import { SIZES, TIME_SLOTS, labelFor } from "@/lib/booking";

const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Vladizzii Tattoo <onboarding@resend.dev>";

export interface BookingEmailData {
  id: number;
  /** "YYYY-MM-DD" */
  date: string;
  timeSlot: string;
  name: string;
  contact: string;
  idea: string;
  placement: string | null;
  size: string | null;
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(key: string) {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function buildEmail(b: BookingEmailData) {
  const when = `${formatDate(b.date)} · ${labelFor(TIME_SLOTS, b.timeSlot)}`;
  const rows: [string, string][] = [
    ["When", when],
    ["Name", b.name],
    ["Contact", b.contact],
    ["Placement", b.placement ?? "—"],
    ["Size", b.size ? labelFor(SIZES, b.size) : "—"],
  ];

  const subject = `New booking request: ${b.name}, ${formatDate(b.date)}`;

  const text = [
    "New booking request",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Idea:",
    b.idea,
    "",
    `Request #${b.id}. Confirm or cancel it in the admin panel.`,
  ].join("\n");

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#000;color:#fff;padding:32px">
    <div style="max-width:520px;margin:0 auto;background:#0d0d0d;border-radius:20px;padding:28px">
      <p style="margin:0 0 4px;color:#999;font-size:13px">Vladizzii Tattoo</p>
      <h1 style="margin:0 0 20px;font-size:24px;font-weight:400">New booking request</h1>
      <table style="width:100%;border-collapse:collapse;font-size:15px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 0;color:#999;width:110px;vertical-align:top">${k}</td><td style="padding:6px 0">${escapeHtml(v)}</td></tr>`,
          )
          .join("")}
      </table>
      <p style="margin:20px 0 6px;color:#999;font-size:13px">Idea</p>
      <p style="margin:0;font-size:15px;line-height:1.5;white-space:pre-wrap">${escapeHtml(b.idea)}</p>
      <p style="margin:24px 0 0;color:#777;font-size:12px">Request #${b.id}. Confirm or cancel it in the admin panel.</p>
    </div>
  </div>`;

  return { subject, text, html };
}

/**
 * Emails Vlada about a new booking request.
 * Never throws: a failed email must not fail the booking itself.
 * Returns true if Resend accepted the email.
 */
export async function sendBookingNotification(booking: BookingEmailData): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.info("Booking email skipped: RESEND_API_KEY or BOOKING_NOTIFY_EMAIL is not set.");
    return false;
  }

  const { subject, text, html } = buildEmail(booking);
  // Replies go straight to the client when they left an email address.
  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.contact) ? booking.contact : undefined;

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.BOOKING_FROM_EMAIL || DEFAULT_FROM,
        to: to.split(",").map((address) => address.trim()),
        subject,
        text,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error("Booking email failed:", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("Booking email failed:", error);
    return false;
  }
}
