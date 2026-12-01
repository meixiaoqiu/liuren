import type { ReactNode } from 'react';
import './site.css';

export const metadata = { title: '大六壬', referrer: 'no-referrer' as const, description: '大六壬排盘、课经、毕法与基础速查。' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN"><body>
    <header><div className="header-inner"><a className="brand" href="/">大六壬</a>
      <nav aria-label="主导航"><a href="/pan/create">排盘</a><a href="/kejing">课经</a><a href="/bifa">毕法</a><a href="/reference">速查</a></nav>
    </div></header>
    <main>{children}</main>
  </body></html>;
}
