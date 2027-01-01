import { MAIL_FROM, RESEND_API_KEY } from 'astro:env/server';
import { supportEmail, topics } from '../data/contact';
import { siteName } from '../data/site';
import type { ContactMessage } from './messages';

/**
 * Emails a new message to the support inbox. Replying to the alert answers the sender.
 * It's plain text on purpose: nothing a stranger writes can become a hidden link or code.
 */
export async function sendAlert(input: ContactMessage): Promise<void> {
  if (!RESEND_API_KEY) throw new Error('Add RESEND_API_KEY to .env. See .env.example.');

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
