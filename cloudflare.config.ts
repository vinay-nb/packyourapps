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
      // Stores contact messages. The ID isn't a secret: only our Cloudflare account can use it.
      DB: bindings.d1({ name: 'packyourapps', id: 'f25a9e31-38c5-42c1-84dd-60f3d52af33f' }),
      // Who alerts come from. Resend sends them only once packyourapps.com is verified there.
      MAIL_FROM: bindings.text('PackYourApps <alerts@packyourapps.com>'),
      // The value is kept in .env, never here. See README.md.
      RESEND_API_KEY: bindings.secret(),
    },
  },
});
