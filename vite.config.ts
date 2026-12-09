import { defineConfig, type Plugin } from 'vite';
import vinext from 'vinext';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export default defineConfig(async () => {
  const plugin = process.env.LIUREN_KNOWLEDGE_ENTRY;
  const entry = plugin && resolve(plugin).replaceAll('\\', '/');
  const host = fileURLToPath(new URL('./app/knowledge-default.ts', import.meta.url)).replaceAll('\\', '/');
  const serverOnly: Plugin = {
    name: 'liuren-knowledge-server-only',
    enforce: 'pre' as const,
    load(id) {
      const path = id.replaceAll('\\', '/').split('?')[0];
      if (this.environment.config.consumer === 'client' && (path === host || path === entry)) {
        this.error('The knowledge registry is only available on the server.');
      }
      if (path === host && entry) return 'export { default } from ' + JSON.stringify(entry) + ';';
    },
    generateBundle(_options, bundle) {
      if (!plugin || this.environment.config.consumer !== 'client') return;
      for (const output of Object.values(bundle)) {
        if (output.fileName.endsWith('.map')) this.error('Integrated client builds must omit source maps.');
        if (output.type === 'chunk' && Object.keys(output.modules).some(id =>
          id.replaceAll('\\', '/').split('?')[0] === entry)) {
          this.error('The knowledge plugin entry was emitted in the client build.');
        }
      }
    },
  };
  if (process.env.LIUREN_SITES_BUILD !== '1') return { plugins: [serverOnly, vinext(), tailwindcss()] };
  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    plugins: [
      serverOnly,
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
