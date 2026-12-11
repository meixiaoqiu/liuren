import type { ReactNode } from 'react';
import { PublicNavigation } from './public-navigation.js';
import './site.css';

export const metadata = { title: '大六壬', referrer: 'no-referrer' as const, description: '大六壬排盘、课经、毕法与基础速查。' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN"><body className="liuren-public pan-classical-shell antialiased" data-theme="liuren">
    <header className="pan-classical-header sticky top-0 z-10 border-b border-base-content/10 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-x-4 px-3 py-3 sm:px-6">
        <a className="flex items-center gap-3 no-underline" href="/">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-lg font-semibold text-primary-content shadow-sm" aria-hidden="true">壬</span>
          <span><span className="block text-base font-semibold tracking-wide">大六壬排盘</span>
            <span className="block text-xs text-base-content/55">以时起课 · 北京时间</span></span>
        </a>
        <PublicNavigation />
    </div></header>
    <main>{children}</main>
  </body></html>;
}
