import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_SECRET_KEY, SUPABASE_URL } from 'astro:env/server';
import { z } from 'astro/zod';
import { limits, topicIds } from '../data/contact';

/** A single line of text. Line breaks could otherwise add fake details to our alert email. */
const line = (max: number) => z.string().trim().min(1).max(max).regex(/^\P{Cc}+$/u);

export const messageSchema = z.object({
  topic: z.enum(topicIds),
  name: line(limits.name),
  email: z.email().max(limits.email),
  appUrl: z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(limits.appUrl)]),
  message: z.string().trim().min(limits.messageMin).max(limits.message),
});

export type ContactMessage = z.infer<typeof messageSchema>;

let supabase: SupabaseClient | undefined;

/** The secret key skips every database rule, so it must never reach the browser. */
function getSupabase(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    throw new Error('Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env. See .env.example.');
  }
  supabase ??= createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabase;
}

/** Returns false when too many messages arrived in the last hour. The limits are in the database. */
export async function saveMessage(input: ContactMessage): Promise<boolean> {
  const { data, error } = await getSupabase()
    .rpc('save_contact_message', {
      p_topic: input.topic,
      p_name: input.name,
      p_email: input.email,
      p_app_url: input.appUrl,
      p_message: input.message,
    })
    .abortSignal(AbortSignal.timeout(10_000));
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data === true;
}
