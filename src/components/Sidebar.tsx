'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', icon: 'home', label: '首页' },
  { href: '/dialogue', icon: 'forum', label: '对话' },
  { href: '/insights', icon: 'lightbulb', label: '启发' },
  { href: '/plans', icon: 'description', label: '计划' },
  { href: '/tracking', icon: 'check_circle', label: '追踪' },
  { href: '/settings', icon: 'settings', label: '设置' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* 桌面端侧边栏 */}
      <aside className="hidden md:flex glass-sidebar fixed left-0 top-0 h-full w-16 flex-col items-center py-6 z-[60]">
        <div className="mb-8">
          <Link href="/" className="text-primary hover:text-primary/80 transition-colors">
            <span className="material-symbols-outlined text-2xl">bolt</span>
          </Link>
        </div>
        <nav className="flex flex-col gap-4 flex-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`p-3 rounded-xl transition-all flex items-center justify-center ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-on-surface-variant hover:text-primary hover:bg-primary/5'
                }`}
                title={item.label}
              >
                <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* 移动端底部导航 */}
      <nav className="md:hidden glass-nav fixed bottom-0 left-0 right-0 h-16 flex justify-around items-center z-[60]">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-2 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              <span className="text-xs">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}