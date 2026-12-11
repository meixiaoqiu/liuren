'use client';

import { usePathname } from 'next/navigation';

const entries = [
  ['/pan/create', '排盘'], ['/kejing', '课经'], ['/bifa', '毕法'], ['/reference', '速查'], ['/about', '关于'],
];

export function PublicNavigation() {
  const current = usePathname() ?? '';
  return <nav className="menu menu-horizontal flex-wrap p-0" aria-label="主导航">
    <ul className="menu menu-horizontal flex-wrap p-0">{entries.map(([href, title]) => {
      const active = current === href || current.startsWith(href + '/') || (current === '/' && href === '/pan/create');
      return <li key={href}><a href={href} aria-current={active ? 'page' : undefined}
        className={active ? 'text-primary' : undefined}>{title}</a></li>;
    })}</ul>
  </nav>;
}
