/** Prints the latest contact form messages, newest first: npm run messages */
import { createClient } from '@supabase/supabase-js';

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error('Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env. See .env.example.');
  process.exit(1);
}

const { data, error } = await createClient(SUPABASE_URL, SUPABASE_SECRET_KEY)
  .from('contact_messages')
  .select()
  .order('id', { ascending: false })
  .limit(50);
if (error) {
  console.error(`Supabase: ${error.message}`);
  process.exit(1);
}

/** Strangers write these, so remove the codes that can control a terminal. */
const clean = (text) => text.replace(/[^\P{Cc}\n]/gu, '');

if (data.length === 0) console.log('No messages yet.');
for (const { id, created_at, topic, name, email, app_url, message } of data) {
  console.log(`\n#${id}  ${created_at}  [${topic}]  ${clean(name)} <${clean(email)}>`);
  if (app_url) console.log(`App: ${clean(app_url)}`);
  console.log(clean(message));
}
