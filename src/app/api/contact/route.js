import { Resend } from "resend";
import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";

export const runtime = "nodejs";

/**
 * Read an env var defensively: hosting dashboards store values literally, so a
 * value pasted with surrounding quotes or a trailing newline would otherwise be
 * sent as part of the credential and rejected as "invalid".
 */
function env(name) {
  const raw = process.env[name];
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/^(['"])(.*)\1$/, "$2").trim();
}

/**
 * Pick URL and token as a pair. `Redis.fromEnv()` falls back per variable
 * (UPSTASH_* → KV_*), so a URL from one database can end up paired with a
 * token from another (e.g. after connecting the Vercel Upstash integration),
 * which Upstash rejects as wrong credentials.
 */
function redisConfig() {
  const upstashUrl = env("UPSTASH_REDIS_REST_URL");
  const upstashToken = env("UPSTASH_REDIS_REST_TOKEN");
  if (upstashUrl && upstashToken) return { url: upstashUrl, token: upstashToken };

  const kvUrl = env("KV_REST_API_URL");
  const kvToken = env("KV_REST_API_TOKEN");
  if (kvUrl && kvToken) return { url: kvUrl, token: kvToken };

  return null;
}

// Feempipo's inbox: sends the notification and receives it. The visitor's
// address goes in replyTo, so replying from this inbox answers the visitor.
const CONTACT_ADDRESS = "connect@feempipo.com";

// Created on first request, not at import time: `new Resend()` throws when the
// key is missing, which would crash the build or every request with no useful log.
let clients;
function getClients() {
  if (clients) return clients;

  const missing = [];
  const resendKey = env("RESEND_API_KEY");
  const redisCfg = redisConfig();
  if (!resendKey) missing.push("RESEND_API_KEY");
  if (!redisCfg) missing.push("UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN");
  if (missing.length) {
    console.error(`Contact API: missing env vars: ${missing.join(", ")}`);
    return null;
  }

  const redis = new Redis(redisCfg);
  clients = {
    redis,
    ratelimit: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(3, "10 m"),
      prefix: "feempipo:contact",
    }),
    resend: new Resend(resendKey),
  };
  return clients;
}

const GENERIC_ERROR =
  "Unable to send your message right now. Please try again later.";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }

  const { firstName, email, phone, message, website } = body ?? {};

  // Honeypot: bots fill the hidden field. Pretend success.
  if (typeof website !== "string" || website.trim() !== "") {
    return Response.json({ success: true });
  }

  if (
    typeof firstName !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof message !== "string"
  ) {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }

  const name = firstName.trim();
  const senderEmail = email.trim();
  const userMessage = message.trim();
  const userPhone = phone.trim();

  if (
    name.length < 2 ||
    name.length > 80 ||
    !/\p{L}/u.test(name) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail) ||
    userPhone.length > 25 ||
    userMessage.length < 15 ||
    userMessage.length > 2000
  ) {
    return Response.json(
      { error: "Please check your form details." },
      { status: 400 },
    );
  }

  const c = getClients();
  if (!c) return Response.json({ error: GENERIC_ERROR }, { status: 500 });

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";

  const duplicateKey = `feempipo:duplicate:${createHash("sha256")
    .update(
      `${senderEmail.toLowerCase()}|${userMessage.toLowerCase().replace(/\s+/g, " ")}`,
    )
    .digest("hex")}`;

  // Spam guards. If Redis is unreachable or misconfigured, log it and still
  // deliver the message rather than failing the whole form.
  let duplicateKeySet = false;
  try {
    const { success: allowed } = await c.ratelimit.limit(ip);
    if (!allowed) {
      return Response.json(
        { error: "Too many messages. Please try again in a few minutes." },
        { status: 429 },
      );
    }

    const isNew = await c.redis.set(duplicateKey, "1", { nx: true, ex: 600 });
    if (isNew !== "OK") return Response.json({ success: true });
    duplicateKeySet = true;
  } catch (error) {
    console.error("Contact API: Redis error (continuing without spam guard):", error);
  }

  try {
    const { data, error } = await c.resend.emails.send({
      from: `Feempipo Contact <${CONTACT_ADDRESS}>`,
      to: [CONTACT_ADDRESS],
      replyTo: senderEmail,
      subject: `New contact enquiry from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${senderEmail}`,
        `Phone: ${userPhone || "Not provided"}`,
        "",
        "Message:",
        userMessage,
      ].join("\n"),
    });

    if (error) throw Object.assign(new Error(error.message), { resend: error });
    return Response.json({ success: true, id: data?.id });
  } catch (error) {
    console.error("Contact API: Resend error:", error?.resend ?? error);
    // Let the visitor retry instead of having the retry swallowed as a duplicate.
    if (duplicateKeySet) {
      await c.redis.del(duplicateKey).catch(() => {});
    }
    return Response.json({ error: GENERIC_ERROR }, { status: 500 });
  }
}
