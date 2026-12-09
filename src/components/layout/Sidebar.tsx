'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Dokumen Saya', href: '/documents', icon: '📁' },
  { name: 'Semua Dokumen', href: '/documents/all', icon: '📚' },
  { name: 'Folder', href: '/folders', icon: '🗂️' },
  { name: 'Kategori', href: '/categories', icon: '🏷️' },
  { name: 'Dibagikan', href: '/shared', icon: '🔗' },
  { name: 'Versi', href: '/versions', icon: '🕐' },
  { name: 'Aktivitas', href: '/activity', icon: '📋' },
];

const adminNavigation = [
  { name: 'Manajemen User', href: '/users', icon: '👥' },
  { name: 'Monitoring Storage', href: '/storage', icon: '💾' },
];

export function Sidebar({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const isAdmin = profile?.role === 'admin';

  return (
    <aside className={cn(
      'fixed left-0 top-0 z-40 h-screen bg-white border-r border-gray-200 transition-all duration-300',
      collapsed ? 'w-16' : 'w-64'
    )}>
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className={cn(
          'flex items-center justify-between h-16 px-4 border-b border-gray-200',
          collapsed && 'justify-center'
        )}>
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">📄</span>
            {!collapsed && (
              <span className="text-xl font-bold text-primary-600">DocManager</span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors',
              collapsed && 'mx-auto'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label="Main navigation">
          {!collapsed && (
            <>
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Menu Utama
              </h3>
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    pathname === item.href
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  )}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </>
          )}

          {isAdmin && !collapsed && (
            <>
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-2">
                Admin
              </h3>
              {adminNavigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    pathname === item.href
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  )}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </>
          )}

          {collapsed && (
            <>
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex justify-center px-3 py-2.5 rounded-lg transition-colors relative',
                    pathname === item.href
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  )}
                  title={item.name}
                >
                  <span className="text-xl">{item.icon}</span>
                </Link>
              ))}
              {isAdmin && adminNavigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex justify-center px-3 py-2.5 rounded-lg transition-colors relative',
                    pathname === item.href
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  )}
                  title={item.name}
                >
                  <span className="text-xl">{item.icon}</span>
                </Link>
              ))}
            </>
          )}
        </nav>

        {/* User Info */}
        <div className={cn('p-4 border-t border-gray-200', collapsed && 'hidden')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
              {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{profile?.full_name || 'User'}</p>
              <p className="text-xs text-gray-500 capitalize">{profile?.role || 'user'}</p>
            </div>
          </div>
          <Link
            href="/profile"
            className="mt-3 block px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Pengaturan Profil
          </Link>
        </div>
      </div>
    </aside>
  );
}