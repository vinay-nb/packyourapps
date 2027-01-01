# PackYourApps

![PackYourApps: land with the right apps](public/share.png)

**A directory of useful travel apps.** Pick a country, and a suitcase packs itself with the apps
you'll need there: taxis, trains, maps, money, translation and more.

It lists 72 apps in 12 categories, with a page for each of 16 countries.

## What visitors can do

- **Choose a country** on the boarding pass and see local apps first, such as GO Taxi in Japan.
- **Search and filter** by category, device and whether an app works offline.
- **Open the official store page** with buttons that match their phone.
- **Save apps to "My kit"** and share the kit or trip as a link. No account needed.
- **Send a message**, including a request to feature their app.

## Get started

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:4321. Everything works without any keys, except sending the contact form.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site on your computer and updates it as you edit |
| `npm run build` | Checks the code and every app's details, then builds the site |
| `npm run preview` | Runs the built site the way Cloudflare will. Build first |
| `npm run icons` | Downloads official icons for apps that don't have one |
| `npm run messages` | Prints the latest 50 contact messages |
| `npm run deploy` | Builds the site and **puts it live** |

## Add an app

1. Create a file in `src/content/apps/`. Its name becomes the app's permanent ID, such as
   `grab.json`.
2. Fill it in like this:

   ```json
   {
     "name": "Grab",
     "url": "https://www.grab.com/",
     "stores": { "ios": 647268330, "android": "com.grabtaxi.passenger" },
     "web": false,
     "summary": "The main ride-hailing app across Southeast Asia, with food delivery in the same place.",
     "bestFor": "Getting around most of Southeast Asia with one app",
     "categories": ["cabs"],
     "countries": ["SG", "TH", "VN", "ID", "MY"],
     "cost": "pay",
     "offline": "no",
     "keywords": "food delivery",
     "checked": "2027-01-01"
   }
   ```

3. Run `npm run icons`, then `npm run build`.

The app then appears in search and on the right category, country and offline pages. If something is
wrong, such as a misspelled category, the build stops and names the problem.

| Field | What to write |
|---|---|
| `stores` | The number in the App Store link and the ID in the Google Play link. Check the developer's name, because copycat apps are common |
| `web` | `true` if it also works in a web browser |
| `summary` | 20 to 120 characters |
| `bestFor` | Finishes the sentence "Best for…", in 10 to 70 characters |
| `categories` | IDs from `src/data/categories.ts`. The first one is the main category |
| `countries` | `"worldwide"`, or codes from `src/data/countries.ts` |
| `cost` | `free`, `extra` (free with paid upgrades) or `pay` (you pay for what you book or use) |
| `offline` | `yes`, `paid` (only in the paid version) or `no` |
| `keywords` | Optional extra search words that aren't on the card |
| `checked` | The date someone last confirmed the details |

**To add a country,** add a line to `src/data/countries.ts`. Its page is created automatically.

## How it works

Every page is built ahead of time, so visitors get plain, fast HTML. Only the contact form runs code
on a server.

```
App files (JSON) ──► checked and built by Astro ──► ready-made pages ──► visitor

Contact form ──► /api/contact ──► saved in Supabase ──► alert email sent by Resend
```

A message is saved before the email is sent, so an email problem can't lose it.

| Tool | Why it's here |
|---|---|
| [Astro](https://astro.build) | Builds the pages |
| [React](https://react.dev) | Runs the interactive parts, such as filters and My kit |
| [Cloudflare Workers](https://workers.cloudflare.com) | Hosts the site |
| [Supabase](https://supabase.com) | Stores contact messages |
| [Resend](https://resend.com) | Emails an alert for each message |

### Where things are

```
src/
  content/apps/     One file per app
  data/             Categories, countries, site name and contact settings
  pages/            One file per type of page, plus api/contact.ts
  components/       Parts of the page: .astro is static, .tsx is interactive
  lib/              The logic: search, ranking, packing, kits and messages
  styles/           One stylesheet per part of the site
  assets/icons/     App icons
public/             Files served as they are, including the security headers
scripts/            The icon and message commands
supabase/           Creates the messages table and its limits
cloudflare.config.ts  Hosting settings
```

Good places to start reading:

- `src/lib/rank.ts` decides which apps come first.
- `src/lib/packing.ts` decides what goes in the suitcase.
- `src/lib/search.ts` handles search words and typos.

## Put it online

### First time

1. **Supabase:** create a project, open **SQL Editor**, then paste in and run
   `supabase/migrations/20270101000000_contact_messages.sql`.
2. **Resend:** create an account and an API key. Until your domain is verified there, Resend only
   delivers to the address you signed up with.
3. **Keys:** copy the example file, then fill in the three values.

   ```sh
   cp .env.example .env
   ```

4. **Cloudflare:** sign in with the account that owns packyourapps.com.

   ```sh
   npx cf auth login
   ```

### Every time

```sh
npm run deploy
```

This publishes to https://packyourapps.com and sends the keys in `.env` to Cloudflare, which stores
them encrypted.

**Never commit `.env` or share its keys.** The Supabase secret key can read every message.

## Privacy and security

- Kits and the chosen country stay in the visitor's own browser.
- Only the server can read or save messages. Supabase's public key is blocked.
- The form accepts 5 messages an hour per email address and 60 across the whole site.
- Pages load only our own scripts, and other sites can't show ours inside a frame.

## House rules

- **Colours:** orange `#ff6115` and cream `#fffcf4`, with dark brown for text.
- **Code:** keep it simple, with no more than 300 lines in a file.
- **Movement:** every animation must respect the visitor's "reduce motion" setting.
- **Paid apps:** if an app pays to be featured, it's marked Sponsored.
- **Icons:** Apple allows its app icons only near an App Store badge that links to the app.
