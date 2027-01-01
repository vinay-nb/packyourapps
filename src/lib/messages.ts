import { MAIL_FROM, RESEND_API_KEY } from 'astro:env/server';
import { z } from 'astro/zod';
import { env } from 'cloudflare:workers';
import { limits, siteName, supportEmail, topicIds, topics } from '../data/site';

/** Finds HTML such as <script> or </a>, but not "under < 5 euros", "<3" or <me@example.com>. */
const htmlTag = /<\s*[/!?]?\s*[a-z][a-z0-9:-]*(?=[\s/>]|$)|<!--/i;
const noCode = (text: string) => !htmlTag.test(text);
const codeError = "Please remove any code or HTML tags, such as <script>. We accept plain text only.";

/** Line breaks in a name or address could otherwise add fake details to our alert email. */
const line = (max: number) =>
  z.string().trim().min(1).max(max).regex(/^[^\p{Cc}\p{Zl}\p{Zp}]+$/u).refine(noCode, codeError);

/** Several lines of text, without the hidden control codes that no keyboard types. */
const paragraphs = (min: number, max: number) =>
  z.string().trim().min(min).max(max).regex(/^[\P{Cc}\t\r\n]+$/u).refine(noCode, codeError);

export const messageSchema = z.object({
  topic: z.enum(topicIds),
  name: line(limits.name),
  email: z.email().max(limits.email),
  appUrl: z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(limits.appUrl).refine(noCode)]),
  message: paragraphs(limits.messageMin, limits.message),
});

/** Tells the sender about code in their message. Other mistakes are caught by the form itself. */
export function explainError(error: z.ZodError): string {
  const hasCode = error.issues.some(({ message }) => message === codeError);
  return hasCode ? codeError : 'Please check the form and try again.';
}

export type ContactMessage = z.infer<typeof messageSchema>;

/** Messages accepted in an hour. The second limit stops a spammer who keeps changing address. */
const hourlyLimits = { sender: 5, everyone: 60 } as const;

/** Checks the limits and saves in one step, so messages sent together can't slip past. */
const insertWithinLimits = `
  WITH recent AS (
    SELECT email FROM contact_messages WHERE created_at > datetime('now', '-1 hour')
  )
  INSERT INTO contact_messages (topic, name, email, app_url, message)
  SELECT ?1, ?2, ?3, ?4, ?5
  WHERE (SELECT count(*) FROM recent WHERE lower(email) = lower(?3)) < ?6
    AND (SELECT count(*) FROM recent) < ?7`;

/** Returns false when too many messages arrived in the last hour. */
export async function saveMessage(input: ContactMessage): Promise<boolean> {
  const { topic, name, email, appUrl, message } = input;
  const { meta } = await env.DB.prepare(insertWithinLimits)
    .bind(topic, name, email, appUrl, message, hourlyLimits.sender, hourlyLimits.everyone)
    .run();
  return meta.changes > 0;
}

/**
 * Emails a new message to the support inbox. Replying to the alert answers the sender.
 * It's plain text on purpose: nothing a stranger writes can become a hidden link or code.
 */
export async function sendAlert(input: ContactMessage): Promise<void> {
  if (!RESEND_API_KEY) throw new Error('Add RESEND_API_KEY to .env. See README.md.');

  const { topic, name, email, appUrl, message } = input;
  const label = topics.find(({ id }) => id === topic)?.label ?? topic;
  const details = [`From: ${name} <${email}>`, `About: ${label}`];
  if (appUrl) details.push(`App: ${appUrl}`);

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: [supportEmail],
      reply_to: email,
      subject: `${siteName}: ${label} (${name})`,
      text: `${details.join('\n')}\n\n${message}\n`,
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}
