import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig, envField } from 'astro/config';

const secret = { context: 'server', access: 'secret', optional: true };

/** Every page is built ahead of time. Only src/pages/api runs on the server. */
export default defineConfig({
  /** Needed for the sitemap, canonical links and share images. */
  site: 'https://packyourapps.com',
  integrations: [react(), sitemap({ filter: (page) => !page.endsWith('/kit/') })],
  /** Images are already small files, so Cloudflare doesn't need to resize them. */
  adapter: cloudflare({ imageService: 'passthrough' }),
  /** We have no logins, so there's no session storage to set up. */
  session: false,
  security: {
    /** Browsers run and load only our own files. public/_headers adds the other security headers. */
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'none'",
        "object-src 'none'",
      ],
      styleDirective: {
        // Animation delays are written as style attributes. Style blocks stay restricted.
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
  env: {
    /** See .env.example for what each one is. */
    schema: {
      SUPABASE_URL: envField.string({ ...secret, url: true }),
      SUPABASE_SECRET_KEY: envField.string(secret),
      RESEND_API_KEY: envField.string(secret),
      MAIL_FROM: envField.string({ ...secret, default: 'PackYourApps <onboarding@resend.dev>' }),
    },
  },
});
