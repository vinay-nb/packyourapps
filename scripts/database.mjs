/**
 * Works with the contact messages in Cloudflare D1:
 *   npm run database   Creates or updates the messages table
 *   npm run messages   Prints the latest 50 messages, newest first
 * Add "-- --local" to use the practice database on this computer.
 */
import { spawnSync } from 'node:child_process';
import config from '../cloudflare.config.ts';

const databaseId = config.worker.env.DB.id;
const where = process.argv.includes('--local') ? ['--local'] : [];

/** Runs Cloudflare's command line tool and returns what it printed. */
function runCf(...args) {
  const { status, stdout, stderr } = spawnSync('npx', ['--no-install', 'cf', ...args, ...where], {
    encoding: 'utf8',
  });
  if (status !== 0) {
    console.error(stderr || stdout);
    process.exit(1);
  }
  return stdout;
}

/** Strangers write these, so remove the codes that can control a terminal. */
const clean = (text) => text.replace(/[^\P{Cc}\n]/gu, '');

function printMessages() {
  const columns = 'id, created_at, topic, name, email, app_url, message';
  const query = `SELECT ${columns} FROM contact_messages ORDER BY id DESC LIMIT 50`;
  const [{ results }] = JSON.parse(runCf('d1', 'raw', databaseId, '--sql', query));

  if (results.rows.length === 0) console.log('No messages yet.');
  for (const [id, createdAt, topic, name, email, appUrl, message] of results.rows) {
    console.log(`\n#${id}  ${createdAt} UTC  [${topic}]  ${clean(name)} <${clean(email)}>`);
    if (appUrl) console.log(`App: ${clean(appUrl)}`);
    console.log(clean(message));
  }
}

if (process.argv[2] === 'messages') printMessages();
else console.log(runCf('d1', 'migrations', 'apply', databaseId));
