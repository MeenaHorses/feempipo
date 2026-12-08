import { Resend } from "resend";
import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "10 m"),
  analytics: true,
  prefix: "feempipo:contact",
});
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  try {
    const body = await request.json();

    const { firstName, email, phone, message, website } = body;

    if (typeof website !== "string" || website.trim() !== "") {
      return Response.json({ success: true });
    }
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const { success: allowed } = await ratelimit.limit(ip);

    if (!allowed) {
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
    const duplicateKey = createHash("sha256")
      .update(
        `${senderEmail.toLowerCase()}|${userMessage.toLowerCase().replace(/\s+/g, " ")}`,
      )
      .digest("hex");

    const isNewSubmission = await redis.set(
      `feempipo:duplicate:${duplicateKey}`,
      "1",
      {
        nx: true,
        ex: 600,
      },
    );

    if (isNewSubmission !== "OK") {
      return Response.json({ success: true });
    }
    const { data, error } = await resend.emails.send({
      from: "Feempipo Contact <contact@mail.feempipo.com>",
      to: [process.env.CONTACT_EMAIL],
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

    if (error) {
      console.error("Resend error:", error);
      return Response.json(
        { error: "Couldn't send your message." },
        { status: 500 },
      );
    }

    return Response.json({ success: true, id: data?.id });
  } catch (error) {
    console.error("Contact API error:", error);

    return Response.json(
      {
        error: "Unable to send your message right now. Please try again later.",
      },
      { status: 500 },
    );
  }
}
