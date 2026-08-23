import { normalizeNgPhone } from "@/lib/utils";

export type OtpChannel = "email" | "sms";

export type OtpDelivery = {
  ok: boolean;
  via: OtpChannel[];
  error?: string;
};

function fromAddress() {
  return process.env.OTP_FROM_EMAIL || "SchoolShield <onboarding@resend.dev>";
}

function otpText(code: string) {
  return `Your SchoolShield verification code is ${code}. It expires in 15 minutes. Do not share this code.`;
}

function otpHtml(code: string, name?: string) {
  const greeting = name ? `Hi ${name},` : "Hi,";
  return `<div style="font-family:system-ui,sans-serif;line-height:1.5;color:#14211f">
    <p>${greeting}</p>
    <p>Your SchoolShield one-time code is:</p>
    <p style="font-size:28px;letter-spacing:0.2em;font-weight:700">${code}</p>
    <p>It expires in 15 minutes. If you did not request this, ignore this email.</p>
  </div>`;
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function smsConfigured() {
  const account = process.env.TWILIO_ACCOUNT_SID?.trim();
  const from = process.env.TWILIO_FROM_NUMBER?.trim();
  const user = process.env.TWILIO_API_KEY_SID?.trim() || account;
  const pass = process.env.TWILIO_API_KEY_SECRET?.trim() || process.env.TWILIO_AUTH_TOKEN?.trim();
  return Boolean(account?.startsWith("AC") && from && user && pass);
}

export async function deliverOtp(input: {
  email?: string;
  phone?: string;
  code: string;
  name?: string;
}): Promise<OtpDelivery> {
  const email = (input.email ?? "").trim().toLowerCase();
  const phone = (input.phone ?? "").trim();
  const errors: string[] = [];
  const via: OtpChannel[] = [];

  const jobs: Array<Promise<void>> = [];

  if (email.includes("@") && emailConfigured()) {
    jobs.push(
      sendResendEmail(email, input.code, input.name).then((sent) => {
        if (sent.ok) via.push("email");
        else if (sent.error) errors.push(sent.error);
      }),
    );
  } else if (email.includes("@") && !emailConfigured()) {
    errors.push("Email sending is not configured (missing RESEND_API_KEY).");
  }

  if (phone && smsConfigured()) {
    jobs.push(
      sendTwilioSms(phone, input.code).then((sent) => {
        if (sent.ok) via.push("sms");
        else if (sent.error) errors.push(sent.error);
      }),
    );
  } else if (phone && !smsConfigured()) {
    errors.push("SMS is not fully configured yet. Add TWILIO_ACCOUNT_SID and TWILIO_FROM_NUMBER.");
  }

  await Promise.all(jobs);

  if (via.length) return { ok: true, via };
  if (!email.includes("@") && !phone) {
    return { ok: false, via, error: "Add a phone number or email to receive the OTP." };
  }
  return { ok: false, via, error: errors[0] || "Could not send the OTP." };
}

async function sendResendEmail(to: string, code: string, name?: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "Missing RESEND_API_KEY" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress(),
        to: [to],
        subject: "Your SchoolShield verification code",
        text: otpText(code),
        html: otpHtml(code, name),
      }),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string; error?: { message?: string } };
    if (!res.ok) {
      const raw = data.error?.message || data.message || `Resend error ${res.status}`;
      if (/only send testing emails|verify a domain/i.test(raw)) {
        return {
          ok: false,
          error:
            "Resend is still in test mode, so it can only email the address on your Resend account. Verify a domain in Resend to email other people.",
        };
      }
      return { ok: false, error: raw };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Email send failed" };
  }
}

function e164(phone: string) {
  const digits = normalizeNgPhone(phone);
  return digits.startsWith("+") ? digits : `+${digits}`;
}

async function sendTwilioSms(phone: string, code: string) {
  const account = process.env.TWILIO_ACCOUNT_SID?.trim();
  const from = process.env.TWILIO_FROM_NUMBER?.trim();
  const user = process.env.TWILIO_API_KEY_SID?.trim() || account;
  const pass = process.env.TWILIO_API_KEY_SECRET?.trim() || process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!account || !from || !user || !pass) return { ok: false, error: "Twilio is not fully configured" };
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${account}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: e164(phone),
        From: from,
        Body: otpText(code),
      }),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string; code?: number };
    if (!res.ok) {
      const raw = data.message || `Twilio error ${res.status}`;
      if (/unverified|trial/i.test(raw)) {
        return {
          ok: false,
          error:
            "Twilio trial can only text verified numbers. Verify this phone in the Twilio Console, or upgrade the account.",
        };
      }
      return { ok: false, error: raw };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "SMS send failed" };
  }
}
