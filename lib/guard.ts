import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

export function isAdmin(req: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;
  const h = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || req.headers.get("x-admin-token") || "";
  const a = Buffer.from(h), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
export const unauthorized = () => NextResponse.json({ error: "unauthorized" }, { status: 401 });

const hits = new Map<string, number[]>();
export function rateLimited(req: NextRequest, key: string, max = 8, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const k = `${key}:${ip}`;
  const now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(k, arr);
  return arr.length > max;
}

const DISPOSABLE = ["mailinator.com","guerrillamail.com","guerrillamail.net","sharklasers.com","10minutemail.com","tempmail.com","temp-mail.org","yopmail.com","trashmail.com","getnada.com","dispostable.com","maildrop.cc","throwawaymail.com","fakeinbox.com","mintemail.com","mailnesia.com","tempail.com","emailondeck.com","moakt.com","spamgourmet.com","grr.la","mohmal.com","burnermail.io","tempinbox.com","trash-mail.com"];
const BLOCK_LOCAL = /^(test|testing|tester|asdf|qwerty|fake|foo|bar|abc|xxx|aaa|null|none|noreply|no-reply|admin|example|sample|demo)\d*$/i;
export function emailProblem(raw: unknown): string | null {
  const email = String(raw || "").trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return "Please enter a valid email.";
  const [local, domain] = email.split("@");
  if (BLOCK_LOCAL.test(local)) return "Please use your real email.";
  if (/(^|\.)(example\.(com|org|net)|test\.com|test|invalid|localhost)$/.test(domain)) return "Please use your real email.";
  if (DISPOSABLE.includes(domain)) return "Please use a non-disposable email.";
  return null;
}
export const clean = (v: unknown, max = 500) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
