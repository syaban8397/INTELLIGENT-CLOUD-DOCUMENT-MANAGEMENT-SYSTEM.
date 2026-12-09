'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export function SettingsClient() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'appearance'>('general');
  const [settings, setSettings] = useState({
    language: 'id',
    timezone: 'Asia/Jakarta',
    dateFormat: 'DD/MM/YYYY',
    emailNotifications: true,
    pushNotifications: false,
    activityDigest: false,
    theme: 'light' as 'light' | 'dark' | 'system',
    compactMode: false,
  });

  const handleChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan</h1>
        <p className="text-gray-600 mt-1">Kelola preferensi aplikasi Anda</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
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
              <select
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
              <select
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
              <select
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

          <div className="pt-4 border-t border-gray-200">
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
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Notifikasi Email</span>
            </label>
            <p className="ml-7 text-sm text-gray-500">Terima notifikasi email untuk aktivitas penting</p>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={(e) => handleChange('pushNotifications', e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Notifikasi Push</span>
            </label>
            <p className="ml-7 text-sm text-gray-500">Terima notifikasi browser secara real-time</p>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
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
                  <input
                    type="radio"
                    name="theme"
                    value={theme}
                    checked={settings.theme === theme}
                    onChange={(e) => handleChange('theme', e.target.value)}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <div className="text-3xl mb-1">
                      {theme === 'light' && '☀️'}
                      {theme === 'dark' && '🌙'}
                      {theme === 'system' && '💻'}
                    </div>
                    <span className="font-medium capitalize">{theme}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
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
      <div className="flex justify-end">
        <button className="btn-primary">
          Simpan Pengaturan
        </button>
      </div>
    </div>
  );
}