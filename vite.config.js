import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site's web address, without a slash at the end, for example 'https://example.lk'.
// WhatsApp and Facebook need it to find the picture on the share card, so set it, then build again.
const SITE = 'https://sulana-ux.github.io/bs-class'

export default defineConfig({
  plugins: [react(), { name: 'site-address', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE%', SITE) } }],
  base: './',
  // Wait until a file is fully written before reloading, so a half-saved file is never cached.
  server: { watch: { awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 } } },
})
