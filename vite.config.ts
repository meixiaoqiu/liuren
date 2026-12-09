import { defineConfig } from 'vite';
import vinext from 'vinext';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(async () => {
  if (process.env.LIUREN_SITES_BUILD !== '1') return { plugins: [vinext(), tailwindcss()] };
  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    plugins: [
      vinext(),
      tailwindcss(),
      cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        inspectorPort: false,
        config: {
          name: 'liuren',
          main: './worker/index.ts',
          compatibility_date: '2026-05-15',
          compatibility_flags: ['nodejs_compat'],
        },
      }),
    ],
  };
});
