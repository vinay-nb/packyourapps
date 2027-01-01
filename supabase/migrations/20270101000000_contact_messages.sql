-- Messages from the contact form. Only our server can read or add them.
create table public.contact_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  topic text not null check (topic in ('question', 'feature', 'correction', 'other')),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 200),
  app_url text not null default '' check (app_url = '' or app_url ~* '^https?://'),
  message text not null check (char_length(message) between 10 and 3000),
  constraint app_url_length check (char_length(app_url) <= 300)
);

create index contact_messages_created_at on public.contact_messages (created_at desc);

-- Row level security with no policies blocks Supabase's public key completely.
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant select, insert on public.contact_messages to service_role;

-- Saves a message unless too many arrived in the last hour. Returns whether it was saved.
-- The limit for the whole site stops a spammer who changes address from flooding the inbox.
create function public.save_contact_message(
  p_topic text, p_name text, p_email text, p_app_url text, p_message text
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  from_sender integer;
  from_everyone integer;
begin
  -- One at a time, so messages sent together can't slip past the limit.
  perform pg_advisory_xact_lock(hashtext('save_contact_message'));

  select count(*) filter (where lower(email) = lower(p_email)), count(*)
  into from_sender, from_everyone
  from public.contact_messages
  where created_at > now() - interval '1 hour';

  if from_sender >= 5 or from_everyone >= 60 then
    return false;
  end if;

  insert into public.contact_messages (topic, name, email, app_url, message)
  values (p_topic, p_name, p_email, p_app_url, p_message);
  return true;
end;
$$;

revoke all on function public.save_contact_message from public, anon, authenticated;
grant execute on function public.save_contact_message to service_role;
