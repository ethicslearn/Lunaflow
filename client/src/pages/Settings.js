import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { THEMES, exportData } from '../../utils';
import { MdDownload, MdUpload, MdWarning } from 'react-icons/md';

export default function Settings() {
  const { profile, updateProfile, periods, moods, symptoms, flows, journals, setOnboardingDone } = useApp();
  const [form, setForm] = useState({
    name: profile?.name || '',
    nickname: profile?.nickname || '',
    theme: profile?.theme || 'moonlight',
    cycleLength: profile?.cycleLength || 28,
    periodLength: profile?.periodLength || 5,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateProfile({ ...profile, ...form });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleExport = () => {
    exportData({ profile, periods, moods, symptoms, flows, journals });
  };

  const handleReset = () => {
    if (window.confirm('⚠️ This will delete ALL your data and restart the app. This cannot be undone. Continue?')) {
      if (window.confirm('Are you absolutely sure? All period logs, moods, and journals will be lost.')) {
        localStorage.clear();
        setOnboardingDone(false);
        window.location.reload();
      }
    }
  };

  return (
    <div className="px-4 pt-6 pb-8 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-semibold text-gray-800 mb-6">Settings ⚙️</h1>

      {/* Profile */}
      <section className="mb-6">
        <p className="font-semibold text-gray-500 text-xs uppercase tracking-wide mb-3">Profile</p>
        <div className="luna-card p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Name</label>
            <input className="luna-input" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Nickname</label>
            <input className="luna-input" placeholder="Optional" value={form.nickname}
              onChange={e => setForm(f => ({ ...f, nickname: e.target.value }))} />
          </div>
        </div>
      </section>

      {/* Cycle Settings */}
      <section className="mb-6">
        <p className="font-semibold text-gray-500 text-xs uppercase tracking-wide mb-3">Cycle Settings</p>
        <div className="luna-card p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Cycle Length (days)</label>
            <input type="number" className="luna-input" min={18} max={45} value={form.cycleLength}
              onChange={e => setForm(f => ({ ...f, cycleLength: Number(e.target.value) }))} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Period Length (days)</label>
            <input type="number" className="luna-input" min={1} max={15} value={form.periodLength}
              onChange={e => setForm(f => ({ ...f, periodLength: Number(e.target.value) }))} />
          </div>
        </div>
      </section>

      {/* Theme */}
      <section className="mb-6">
        <p className="font-semibold text-gray-500 text-xs uppercase tracking-wide mb-3">Theme</p>
        <div className="luna-card p-4">
          <div className="space-y-2">
            {THEMES.map(theme => (
              <button key={theme.key}
                onClick={() => {
                  setForm(f => ({ ...f, theme: theme.key }));
                  document.documentElement.setAttribute('data-theme', theme.key);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                  form.theme === theme.key ? 'border-purple-400' : 'border-transparent'
                }`}
                style={{ background: form.theme === theme.key ? '#F9F5FF' : '#FAFAFA' }}>
                <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${theme.gradient}`} />
                <span className="text-sm font-medium text-gray-700">{theme.label}</span>
                {form.theme === theme.key && <span className="ml-auto text-purple-500 text-sm">✓</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Save button */}
      <button onClick={handleSave} disabled={saving} className="luna-btn w-full mb-6">
        {saved ? '✓ Saved!' : saving ? 'Saving...' : 'Save Changes'}
      </button>

      {/* Data Management */}
      <section className="mb-6">
        <p className="font-semibold text-gray-500 text-xs uppercase tracking-wide mb-3">Data Management</p>
        <div className="space-y-3">
          <button onClick={handleExport}
            className="w-full flex items-center gap-3 p-4 luna-card text-left">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#EDE9FE' }}>
              <MdDownload size={20} color="#A78BFA" />
            </div>
            <div>
              <p className="font-semibold text-gray-700 text-sm">Export Data</p>
              <p className="text-xs text-gray-400">Download all your data as JSON</p>
            </div>
          </button>

          <label className="w-full flex items-center gap-3 p-4 luna-card cursor-pointer">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#F0FDF4' }}>
              <MdUpload size={20} color="#16A34A" />
            </div>
            <div>
              <p className="font-semibold text-gray-700 text-sm">Import Data</p>
              <p className="text-xs text-gray-400">Restore from a backup file</p>
            </div>
            <input type="file" accept=".json" className="hidden"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                alert('Import functionality: Please ensure your backend is running to restore data.');
              }} />
          </label>
        </div>
      </section>

      {/* Danger Zone */}
      <section>
        <p className="font-semibold text-red-400 text-xs uppercase tracking-wide mb-3">Danger Zone</p>
        <button onClick={handleReset}
          className="w-full flex items-center gap-3 p-4 rounded-2xl border-2 border-red-100 bg-red-50">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-100">
            <MdWarning size={20} color="#EF4444" />
          </div>
          <div className="text-left">
            <p className="font-semibold text-red-600 text-sm">Reset App</p>
            <p className="text-xs text-red-400">Delete all data and start over</p>
          </div>
        </button>
      </section>

      {/* App Info */}
      <div className="text-center mt-8">
        <p className="text-4xl mb-1">🌙</p>
        <p className="font-display font-semibold text-gray-600">LunaFlow</p>
        <p className="text-xs text-gray-400">Track Your Flow, Know Your Rhythm</p>
        <p className="text-xs text-gray-300 mt-1">v1.0.0</p>
      </div>
    </div>
  );
}
