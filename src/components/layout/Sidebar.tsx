'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderOpen,
  LibraryBig,
  Folder,
  Tags,
  Link2,
  History,
  ClipboardList,
  Users,
  HardDrive,
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn, getInitials } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Dokumen Saya', href: '/documents', icon: FolderOpen },
  { name: 'Semua Dokumen', href: '/documents/all', icon: LibraryBig },
  { name: 'Folder', href: '/folders', icon: Folder },
  { name: 'Kategori', href: '/categories', icon: Tags },
  { name: 'Dibagikan', href: '/shared', icon: Link2 },
  { name: 'Versi', href: '/versions', icon: History },
  { name: 'Aktivitas', href: '/activity', icon: ClipboardList },
];

const adminNavigation: NavItem[] = [
  { name: 'Manajemen User', href: '/users', icon: Users },
  { name: 'Monitoring Storage', href: '/storage', icon: HardDrive },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const darkIconButton =
  'inline-flex flex-shrink-0 items-center justify-center rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brass-400';

export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { profile } = useAuth();

  const isAdmin = profile?.role === 'admin';

  const isActive = (href: string) => {
    if (pathname === href) return true;
    if (href === '/documents') {
      return pathname.startsWith('/documents/') && pathname !== '/documents/all';
    }
    if (href === '/documents/all' || href === '/dashboard') return false;
    return pathname.startsWith(`${href}/`);
  };

  const linkClasses = (active: boolean) =>
    cn(
      'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
      active
        ? 'bg-white/10 text-white shadow-sm ring-1 ring-inset ring-white/10 before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-brass-400'
        : 'text-slate-300 hover:bg-white/5 hover:text-white'
    );

  const renderExpandedItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.name}
        href={item.href}
        onClick={onCloseMobile}
        aria-current={active ? 'page' : undefined}
        className={linkClasses(active)}
      >
        <Icon className={cn('h-5 w-5 flex-shrink-0', active ? 'text-brass-300' : 'text-slate-400')} strokeWidth={1.75} />
        <span className="truncate">{item.name}</span>
      </Link>
    );
  };

  const renderCollapsedItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.name}
        href={item.href}
        onClick={onCloseMobile}
        aria-current={active ? 'page' : undefined}
        aria-label={item.name}
        title={item.name}
        className={cn(
          'flex items-center justify-center rounded-xl px-3 py-2.5 transition-colors',
          active
            ? 'bg-white/10 text-brass-300 ring-1 ring-inset ring-white/10'
            : 'text-slate-300 hover:bg-white/5 hover:text-white'
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </Link>
    );
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[linear-gradient(180deg,#070b14_0%,#0b1120_45%,#0d1526_100%)] text-slate-300 shadow-panel transition-transform duration-300 will-change-transform lg:z-40 lg:transition-[width]',
          collapsed ? 'lg:w-16' : 'lg:w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        aria-label="Sidebar"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(300px_140px_at_20%_0%,rgba(198,161,91,0.14),transparent_70%)]" />

        <div
          className={cn(
            'relative flex h-16 flex-shrink-0 items-center justify-between border-b border-white/10 px-4',
            collapsed && 'lg:justify-center lg:px-2'
          )}
        >
          <Link href="/dashboard" onClick={onCloseMobile} className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brass-300 to-brass-600 text-ink-950 shadow-[0_6px_16px_-6px_rgba(198,161,91,0.7)]">
              <FileText className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className={cn('truncate font-display text-lg font-semibold tracking-tight text-white', collapsed && 'lg:hidden')}>
              Doc<span className="text-brass-400">Manager</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onToggleCollapsed}
            className={cn(darkIconButton, 'hidden lg:inline-flex')}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className={cn(darkIconButton, 'lg:hidden')}
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="relative flex-1 overflow-y-auto p-3 scrollbar-thin" aria-label="Navigasi utama">
          <div className={collapsed ? 'lg:hidden' : undefined}>
            <h3 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Menu Utama
            </h3>
            <div className="space-y-1">
              {navigation.map(renderExpandedItem)}
            </div>

            {isAdmin && (
              <>
                <h3 className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Admin
                </h3>
                <div className="space-y-1">
                  {adminNavigation.map(renderExpandedItem)}
                </div>
              </>
            )}
          </div>

          <div className={collapsed ? 'hidden lg:block' : 'hidden'}>
            <div className="space-y-1">
              {navigation.map(renderCollapsedItem)}
              {isAdmin && (
                <>
                  <div className="my-3 border-t border-white/10" />
                  {adminNavigation.map(renderCollapsedItem)}
                </>
              )}
            </div>
          </div>
        </nav>

        <div className={cn('relative flex-shrink-0 border-t border-white/10 p-4', collapsed && 'lg:hidden')}>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-brass-300 ring-1 ring-white/15">
              {profile?.full_name ? getInitials(profile.full_name) : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{profile?.full_name || 'User'}</p>
              <p className="text-xs capitalize text-slate-400">{profile?.role === 'admin' ? 'Administrator' : 'Pengguna'}</p>
            </div>
          </div>
          <Link
            href="/profile"
            onClick={onCloseMobile}
            className="mt-3 block rounded-xl px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            Pengaturan Profil
          </Link>
        </div>
      </aside>
    </>
  );
}
