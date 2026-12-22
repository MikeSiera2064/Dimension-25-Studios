import { NextRequest, NextResponse } from "next/server";
import { mkdir, appendFile } from "fs/promises";
import path from "path";

interface RateRecord {
  count: number;
  resetAt: number;
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateLimitStore = new Map<string, RateRecord>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const existing = rateLimitStore.get(ip);
  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }
  existing.count += 1;
  return false;
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many inquiry attempts. Please wait a few minutes or contact us directly by email.",
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Honeypot check for automated bots
  if (typeof body.websiteTrap === "string" && body.websiteTrap.trim().length > 0) {
    return NextResponse.json(
      { ok: false, error: "Submission rejected." },
      { status: 400 }
    );
  }

  const fullName = cleanString(body.fullName, 120);
  const email = cleanString(body.email, 160);
  const phone = cleanString(body.phone, 30);
  const company = cleanString(body.company, 140);
  const location = cleanString(body.location, 120);
  const industry = cleanString(body.industry, 100);
  const referenceUrl = cleanString(body.referenceUrl, 300);
  const projectDetails = cleanString(body.projectDetails, 3000);
  const budget = cleanString(body.budget, 80);
  const timeline = cleanString(body.timeline, 80);
  const contactPreference = cleanString(body.contactPreference, 40);
  const sourcePage = cleanString(body.sourcePage, 120) || "/";

  const rawServices = Array.isArray(body.services) ? body.services : [];
  const services = rawServices
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 6);

  if (fullName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name (at least 2 characters)." },
      { status: 400 }
    );
  }

  if (!email && !phone) {
    return NextResponse.json(
      { ok: false, error: "Please provide either an email address or a phone number." },
      { status: 400 }
    );
  }

  if (email && !isValidEmail(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (phone && !isValidPhone(phone)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone number including country code." },
      { status: 400 }
    );
  }

  if (projectDetails.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please share at least a brief summary of your project goals (10+ characters).",
      },
      { status: 400 }
    );
  }

  const leadId = `D25-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const leadRecord = {
    leadId,
    createdAt: new Date().toISOString(),
    fullName,
    email: email || null,
    phone: phone || null,
    company: company || null,
    location: location || null,
    services,
    industry: industry || null,
    referenceUrl: referenceUrl || null,
    projectDetails,
    budget: budget || null,
    timeline: timeline || null,
    contactPreference: contactPreference || null,
    sourcePage,
    status: "New",
  };

  let persistedLocally = false;
  let webhookDelivered = false;

  const webhookUrl = process.env.INQUIRY_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const webhookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadRecord),
        signal: AbortSignal.timeout(8000),
      });
      webhookDelivered = webhookRes.ok;
    } catch {
      webhookDelivered = false;
    }
  }

  try {
    const dataDir = path.join(process.cwd(), "data");
    await mkdir(dataDir, { recursive: true });
    await appendFile(
      path.join(dataDir, "leads.jsonl"),
      JSON.stringify(leadRecord) + "\n",
      "utf8"
    );
    persistedLocally = true;
  } catch {
    persistedLocally = false;
  }

  if (!persistedLocally && !webhookDelivered) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not save your inquiry right now. Please email us directly at hello@d25.studio.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      leadId,
      message: "Your inquiry has been received.",
    },
    { status: 201 }
  );
}
