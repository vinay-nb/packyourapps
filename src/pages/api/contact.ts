import type { APIRoute } from 'astro';
import { supportEmail } from '../../data/contact';
import { messageSchema, saveMessage } from '../../lib/messages';
import { sendAlert } from '../../lib/notify';

export const prerender = false;

/** Far more than the longest allowed message needs. */
const maxBytes = 32 * 1024;

const headers = {
  'Cache-Control': 'no-store',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
};

const reply = (status: number, error?: string) =>
  Response.json(error ? { error } : { ok: true }, { status, headers });

/** Stops reading as soon as a request is too big, whatever size it claims to be. */
async function readBody(request: Request): Promise<string | null> {
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > maxBytes) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const POST: APIRoute = async ({ request }) => {
  // Other websites can't send JSON here without permission, which blocks forged forms.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply(415, 'Please use the contact form.');
  }

  const text = await readBody(request);
  if (text === null) return reply(413, 'That message is too long.');

  const body = parseJson(text);
  // People never see the "website" field, so anything in it came from a spam bot.
  if (body && typeof body === 'object' && 'website' in body && body.website) return reply(200);

  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) return reply(400, 'Please check the form and try again.');

  try {
    const isSaved = await saveMessage(parsed.data);
    if (!isSaved) {
      return reply(429, `That's a lot of messages. Try again in an hour or email ${supportEmail}.`);
    }
  } catch (error) {
    console.error('Could not save a contact message:', error);
    return reply(500, `We couldn't save your message. Please email ${supportEmail}.`);
  }

  // The message is already safe in the database, so a failed alert isn't the sender's problem.
  await sendAlert(parsed.data).catch((error) => {
    console.error('Message saved, but the alert email failed:', error);
  });
  return reply(201);
};
