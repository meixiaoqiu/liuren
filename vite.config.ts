import { defineConfig } from 'vite';
import vinext from 'vinext';

export default defineConfig(async () => {
  if (process.env.LIUREN_SITES_BUILD !== '1') return { plugins: [vinext()] };
  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    plugins: [
      vinext(),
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
