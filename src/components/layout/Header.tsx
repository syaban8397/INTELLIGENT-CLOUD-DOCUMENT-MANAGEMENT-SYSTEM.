'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LogOut, Menu, Search, Settings, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn, getInitials } from '@/lib/utils';

interface HeaderProps {
  children: ReactNode;
  onMenuClick?: () => void;
}

export function Header({ children, onMenuClick }: HeaderProps) {
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSignOut = () => {
    setOpen(false);
    signOut();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/documents?q=${encodeURIComponent(q)}` : '/documents');
  };

  const searchForm = (id: string) => (
    <form onSubmit={handleSearch} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
      <input suppressHydrationWarning
        id={id}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-full border border-stone-200 bg-white/80 py-2 pl-10 pr-4 text-sm text-gray-900 shadow-sm placeholder-stone-400 transition-colors hover:border-stone-300 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500"
        placeholder="Cari dokumen..."
        aria-label="Cari dokumen"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-[#faf8f4]/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              className="icon-btn -ml-1 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          )}
          <h1 className="truncate text-lg font-semibold text-gray-900 sm:text-xl">
            {children}
          </h1>
        </div>

        <div className="hidden max-w-md flex-1 px-6 md:block">
          {searchForm('global-search')}
        </div>

        <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen(prev => !prev)}
            className="icon-btn md:hidden"
            aria-label="Cari dokumen"
            aria-expanded={mobileSearchOpen}
          >
            <Search className="h-5 w-5" />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              className={cn(
                'flex items-center gap-2 rounded-full p-1.5 pr-2 transition-colors hover:bg-stone-200/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                open && 'bg-stone-200/60'
              )}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-label="Menu profil"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-sm font-semibold text-white shadow-sm">
                {profile?.full_name ? getInitials(profile.full_name) : 'U'}
              </span>
              <span className="hidden max-w-[10rem] truncate text-sm font-medium text-gray-700 sm:block">
                {profile?.full_name || 'User'}
              </span>
              <ChevronDown
                className={cn('hidden h-4 w-4 text-gray-500 transition-transform sm:block', open && 'rotate-180')}
              />
            </button>

            {open && (
              <div
                role="menu"
                aria-label="Menu profil"
                className="animate-slide-down absolute right-0 z-50 mt-2 w-60 origin-top-right rounded-2xl border border-stone-200 bg-white py-1.5 shadow-lift"
              >
                <div className="border-b border-stone-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {profile?.full_name || 'User'}
                  </p>
                  <span
                    className={cn(
                      'badge mt-1.5 capitalize',
                      profile?.role === 'admin'
                        ? 'bg-brass-100 text-brass-700'
                        : 'bg-primary-50 text-primary-700'
                    )}
                  >
                    {profile?.role === 'admin' ? 'Administrator' : 'Pengguna'}
                  </span>
                </div>

                <Link
                  href="/profile"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-stone-50"
                >
                  <User className="h-4 w-4 text-stone-400" />
                  Profil Saya
                </Link>
                <Link
                  href="/settings"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-stone-50"
                >
                  <Settings className="h-4 w-4 text-stone-400" />
                  Pengaturan
                </Link>

                <div className="my-1.5 border-t border-stone-100" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="icon-btn sm:hidden"
            aria-label="Keluar"
            title="Keluar"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="animate-slide-down border-t border-stone-200/70 px-4 py-3 md:hidden">
          {searchForm('global-search-mobile')}
        </div>
      )}
    </header>
  );
}
