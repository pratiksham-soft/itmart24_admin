import nodemailer from "nodemailer";
import { renderTransactionalEmail } from "./transactionalEmail.template";
import type { NotificationType } from "./notifications.service";

type NotificationEmailInput = {
  type: NotificationType;
  title: string;
  message: string;
  occurredAt: string;
  sourceId: string;
  relatedRoute: string | null;
};

type SmtpEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  fromEmail?: string;
  fromName?: string;
};

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromEmail: string;
  fromName: string;
};

const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  "vendor.registered": "New vendor registered",
  "product.submitted": "New product awaiting review",
  "user.registered": "New user registered",
  "guest-report.generated": "New guest report generated",
  "payment.initiated": "Payment initiated",
  "payment.succeeded": "Payment successful",
  "payment.failed": "Payment failed",
};

const readEnv = (name: string) => {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
};

const parsePort = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 465;
};

const parseSecureFlag = (value: string) =>
  ["true", "1", "yes"].includes(value.trim().toLowerCase());

const getSmtpConfig = (): SmtpConfig | null => {
  const host = readEnv("SMTP_HOST");
  const port = parsePort(readEnv("SMTP_PORT"));
  const secure = parseSecureFlag(readEnv("SMTP_SECURE"));
  const user = readEnv("SMTP_USER");
  const pass = readEnv("SMTP_PASS");
  const fromEmail = readEnv("SMTP_FROM_EMAIL");
  const fromName = readEnv("SMTP_FROM_NAME");

  if (
    !host ||
    !user ||
    !pass ||
    !fromEmail ||
    !fromName
  ) {
    return null;
  }

  return {
    host,
    port,
    secure,
    user,
    pass,
    fromEmail,
    fromName,
  };
};

export async function sendSmtpEmail(input: SmtpEmailInput) {
  const config = getSmtpConfig();

  if (!config) {
    throw new Error(
      "SMTP email is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL, and SMTP_FROM_NAME."
    );
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  await transporter.sendMail({
    from: `"${input.fromName ?? config.fromName}" <${input.fromEmail ?? config.fromEmail}>`,
    to: input.to,
    subject: input.subject,
    text: input.text,
    ...(input.html ? { html: input.html } : {}),
  });
}

export async function sendNotificationEmail(
  input: NotificationEmailInput
) {
  const config = getSmtpConfig();
  const toEmail = readEnv("NOTIFICATION_ALERT_EMAIL_TO");

  if (!config || !toEmail) {
    console.error(
      "[notifications] SMTP email skipped because one or more required env vars are missing."
    );
    return;
  }

  const typeLabel = NOTIFICATION_TYPE_LABELS[input.type];
  const subject = `[ITMart24 Alerts] ${typeLabel}`;
  const routeLine = input.relatedRoute ?? "Not available";

  const text = [
    `Event type: ${typeLabel}`,
    `Title: ${input.title}`,
    `Details: ${input.message}`,
    `Timestamp: ${input.occurredAt}`,
    `Source ID: ${input.sourceId}`,
    `Route: ${routeLine}`,
  ].join("\n");

  const { html } = renderTransactionalEmail({
    heading: typeLabel,
    eyebrow: "Admin notification",
    preheader: input.title,
    paragraphs: [input.title, input.message],
    details: {
      heading: "Event details",
      rows: [
        ["Event type", typeLabel],
        ["Timestamp", input.occurredAt],
        ["Source ID", input.sourceId],
        ["Route", routeLine],
      ],
    },
    disclaimer: "This is an automated internal notification for the ITMart24 administration team.",
  });

  await sendSmtpEmail({
    to: toEmail,
    subject,
    text,
    html,
    fromEmail: config.fromEmail,
    fromName: config.fromName,
  });
}
