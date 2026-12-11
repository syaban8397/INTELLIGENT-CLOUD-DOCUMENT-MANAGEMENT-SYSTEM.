'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon, Monitor, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

interface SettingsState {
  language: string;
  timezone: string;
  dateFormat: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  activityDigest: boolean;
  theme: 'light' | 'dark' | 'system';
  compactMode: boolean;
}

const DEFAULT_SETTINGS: SettingsState = {
  language: 'id',
  timezone: 'Asia/Jakarta',
  dateFormat: 'DD/MM/YYYY',
  emailNotifications: true,
  pushNotifications: false,
  activityDigest: false,
  theme: 'light',
  compactMode: false,
};

export function SettingsClient() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'appearance'>('general');
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [notice, setNotice] = useState<string | null>(null);
  const storageKey = `docmanager-settings-${profile?.id ?? 'guest'}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setSettings({ ...DEFAULT_SETTINGS, ...(JSON.parse(saved) as Partial<SettingsState>) });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch {
      setSettings(DEFAULT_SETTINGS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const handleChange = (key: keyof SettingsState, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
      setNotice('Pengaturan berhasil disimpan pada perangkat ini');
    } catch {
      setNotice('Gagal menyimpan pengaturan pada perangkat ini');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Pengaturan</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">Kelola preferensi aplikasi Anda</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200">
        <nav className="flex gap-8" aria-label="Settings tabs">
          <button
            onClick={() => setActiveTab('general')}
            className={cn(
              'pb-3 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'general'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            Umum
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={cn(
              'pb-3 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'notifications'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            Notifikasi
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={cn(
              'pb-3 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'appearance'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            Tampilan
          </button>
        </nav>
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold text-gray-900">Pengaturan Umum</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="language" className="label">Bahasa</label>
              <select suppressHydrationWarning
                id="language"
                value={settings.language}
                onChange={(e) => handleChange('language', e.target.value)}
                className="input"
              >
                <option value="id">Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label htmlFor="timezone" className="label">Zona Waktu</label>
              <select suppressHydrationWarning
                id="timezone"
                value={settings.timezone}
                onChange={(e) => handleChange('timezone', e.target.value)}
                className="input"
              >
                <option value="Asia/Jakarta">WIB (UTC+7)</option>
                <option value="Asia/Makassar">WITA (UTC+8)</option>
                <option value="Asia/Jayapura">WIT (UTC+9)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div>
              <label htmlFor="dateFormat" className="label">Format Tanggal</label>
              <select suppressHydrationWarning
                id="dateFormat"
                value={settings.dateFormat}
                onChange={(e) => handleChange('dateFormat', e.target.value)}
                className="input"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200">
            <p className="text-sm text-gray-500">
              Peran Anda: <span className="font-medium capitalize">{profile?.role || 'user'}</span>
            </p>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold text-gray-900">Preferensi Notifikasi</h2>
          
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input suppressHydrationWarning
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Notifikasi Email</span>
            </label>
            <p className="ml-7 text-sm text-gray-500">Terima notifikasi email untuk aktivitas penting</p>

            <label className="flex items-center gap-3 cursor-pointer">
              <input suppressHydrationWarning
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={(e) => handleChange('pushNotifications', e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Notifikasi Push</span>
            </label>
            <p className="ml-7 text-sm text-gray-500">Terima notifikasi browser secara real-time</p>

            <label className="flex items-center gap-3 cursor-pointer">
              <input suppressHydrationWarning
                type="checkbox"
                checked={settings.activityDigest}
                onChange={(e) => handleChange('activityDigest', e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Ringkasan Aktivitas Harian</span>
            </label>
            <p className="ml-7 text-sm text-gray-500">Kirim ringkasan aktivitas setiap hari jam 08:00</p>
          </div>
        </div>
      )}

      {/* Appearance Tab */}
      {activeTab === 'appearance' && (
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold text-gray-900">Tampilan</h2>
          
          <div>
            <label className="label">Tema</label>
            <div className="flex gap-4">
              {(['light', 'dark', 'system'] as const).map(theme => (
                <label key={theme} className={cn(
                  'flex-1 p-4 rounded-lg border-2 cursor-pointer transition-colors',
                  settings.theme === theme
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                )}>
                  <input suppressHydrationWarning
                    type="radio"
                    name="theme"
                    value={theme}
                    checked={settings.theme === theme}
                    onChange={(e) => handleChange('theme', e.target.value)}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <div className="mb-1 flex justify-center text-3xl text-primary-600">
                      {theme === 'light' && <Sun className="h-8 w-8" strokeWidth={1.5} />}
                      {theme === 'dark' && <Moon className="h-8 w-8" strokeWidth={1.5} />}
                      {theme === 'system' && <Monitor className="h-8 w-8" strokeWidth={1.5} />}
                    </div>
                    <span className="font-medium capitalize">{theme}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input suppressHydrationWarning
                type="checkbox"
                checked={settings.compactMode}
                onChange={(e) => handleChange('compactMode', e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Mode Kompak</span>
            </label>
            <p className="ml-7 text-sm text-gray-500">Kurangi padding dan spacing untuk menampilkan lebih banyak konten</p>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex items-center justify-end gap-4">
        {notice && (
          <p role="status" className="flex items-center gap-1.5 text-sm text-green-700">
            <CheckCircle2 className="h-4 w-4" /> {notice}
          </p>
        )}
        <button className="btn-primary" onClick={handleSave}>
          Simpan Pengaturan
        </button>
      </div>
    </div>
  );
}