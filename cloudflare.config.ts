import { bindings, defineConfig } from 'cf/config';

/** How Cloudflare runs the site: npm run deploy */
export default defineConfig({
  worker: {
    name: 'packyourapps',
    compatibilityDate: '2026-12-15',
    domains: ['packyourapps.com'],
    // Only the real address works, so search engines never see a second copy of the site.
    workersDev: false,
    previewUrls: false,
    observability: { enabled: true },
    env: {
      // Who alerts come from. Until packyourapps.com is verified in Resend, keep this address:
      // it can only send to the email you signed up to Resend with.
      MAIL_FROM: bindings.text('PackYourApps <onboarding@resend.dev>'),
      // The values are kept in .env, never here. See .env.example.
      SUPABASE_URL: bindings.secret(),
      SUPABASE_SECRET_KEY: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),
    },
  },
});
