'use client'

import { useState } from 'react'
import { Settings2, Save, Globe, Mail, Shield, Layers } from 'lucide-react'

interface Setting {
  id: number
  key: string
  value: string | null
  createdAt: string
  updatedAt: string
}

interface SettingsClientProps {
  initialSettings: Setting[]
  pageTitle?: string
  pageDescription?: string
  activeTab?: 'general' | 'ads'
}

const settingDescriptions: Record<string, string> = {
  site_title: 'Judul situs',
  site_description: 'Deskripsi situs',
  site_keywords: 'Keywords SEO',
  contact_email: 'Email kontak',
  max_chord_views_per_day: 'Batas views per hari',
  enable_copy_protection: 'Aktifkan proteksi copy',
  ads_home_sidebar: 'Iklan sidebar halaman home',
  ads_artist_sidebar: 'Iklan sidebar halaman artis',
  ads_chord_detail: 'Iklan halaman detail chord',
}

export default function SettingsClient({
  initialSettings,
  pageTitle = 'Pengaturan',
  pageDescription = 'Kelola konfigurasi aplikasi',
  activeTab = 'general',
}: SettingsClientProps) {
  const [settings] = useState<Setting[]>(initialSettings)
  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initialValues: Record<string, string> = {}
    initialSettings.forEach((s: Setting) => {
      initialValues[s.key] = s.value || ''
    })
    return initialValues
  })
  const [saving, setSaving] = useState(false)

  const saveSettings = async () => {
    setSaving(true)
    try {
      const settingsArray = Object.keys(formValues).map(key => ({
        key,
        value: formValues[key]
      }))

      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: settingsArray })
      })

      alert('Pengaturan berhasil disimpan!')
    } catch (error) {
      console.error('Error saving:', error)
    } finally {
      setSaving(false)
    }
  }

  const getSettingIcon = (key: string) => {
    if (key.includes('site') || key.includes('title')) return <Globe className="h-5 w-5" />
    if (key.includes('email')) return <Mail className="h-5 w-5" />
    if (key.includes('copy') || key.includes('protection')) return <Shield className="h-5 w-5" />
    return <Layers className="h-5 w-5" />
  }

  const getSettingGroup = (key: string) => {
    if (key.includes('ads')) return 'Ads'
    if (key.includes('site') || key.includes('title') || key.includes('keywords')) return 'Situs'
    if (key.includes('email') || key.includes('contact')) return 'Kontak'
    if (key.includes('copy') || key.includes('max') || key.includes('view')) return 'Proteksi'
    return 'Lainnya'
  }

  const groupSettings = () => {
    const groups: Record<string, Setting[]> = {}
    settings.forEach(setting => {
      const group = getSettingGroup(setting.key)
      if (!groups[group]) groups[group] = []
      groups[group].push(setting)
    })
    return groups
  }

  const groupedSettings = groupSettings()

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Settings2 className="h-8 w-8 text-teal-600" />
            {pageTitle}
          </h1>
          <p className="text-gray-600 mt-1">{pageDescription}</p>
        </div>
        <button
          onClick={saveSettings}
          disabled={saving}
          className="flex items-center gap-2 bg-teal-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-teal-700 transition-colors disabled:opacity-50"
        >
          <Save className="h-5 w-5" />
          {saving ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <a
          href="/dashboard/settings"
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeTab === 'general'
              ? 'bg-teal-600 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-teal-300'
          }`}
        >
          General
        </a>
        <a
          href="/dashboard/settings/ads"
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeTab === 'ads'
              ? 'bg-teal-600 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-teal-300'
          }`}
        >
          Ads
        </a>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedSettings).map(([group, groupSettings]) => (
          <div key={group} className="bg-white p-6 rounded-3xl border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{group}</h2>
            <div className="space-y-4">
              {groupSettings.map((setting) => (
                <div key={setting.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    {getSettingIcon(setting.key)}
                    {setting.key.replace(/_/g, ' ').charAt(0).toUpperCase() + setting.key.replace(/_/g, ' ').slice(1)}
                  </label>
                  {setting.key.includes('ads') ? (
                    <textarea
                      value={formValues[setting.key] || ''}
                      onChange={(e) => setFormValues({ ...formValues, [setting.key]: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[120px]"
                      placeholder="Masukkan kode iklan..."
                    />
                  ) : (
                    <input
                      type="text"
                      value={formValues[setting.key] || ''}
                      onChange={(e) => setFormValues({ ...formValues, [setting.key]: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  )}
                  {settingDescriptions[setting.key] && (
                    <p className="text-sm text-gray-500 mt-1">{settingDescriptions[setting.key]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
