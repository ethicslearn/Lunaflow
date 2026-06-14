import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { periodsAPI, moodsAPI, symptomsAPI, flowAPI } from '../../services/api';
import { formatDate, formatDateInput, today, MOODS, SYMPTOMS, FLOW_LEVELS, getMoodByKey, getSymptomByKey, getFlowByKey } from '../../utils';
import { MdDelete, MdEdit } from 'react-icons/md';

const TABS = [
  { key: 'period', label: '🩸 Period' },
  { key: 'mood', label: '😊 Mood' },
  { key: 'symptoms', label: '💊 Symptoms' },
  { key: 'flow', label: '💧 Flow' },
];

function SectionHeader({ title }) {
  return <h2 className="font-display text-xl font-semibold text-gray-800 mb-4">{title}</h2>;
}

// Period Tab
function PeriodTab() {
  const { periods, setPeriods } = useApp();
  const [form, setForm] = useState({ startDate: today(), endDate: '', notes: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      if (editing) {
        const updated = await periodsAPI.update(editing._id, form);
        setPeriods(prev => prev.map(p => p._id === editing._id ? updated : p));
        setEditing(null);
      } else {
        const created = await periodsAPI.create(form);
        setPeriods(prev => [created, ...prev]);
      }
      setForm({ startDate: today(), endDate: '', notes: '' });
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this period entry?')) return;
    await periodsAPI.delete(id);
    setPeriods(prev => prev.filter(p => p._id !== id));
  };

  const handleEdit = (p) => {
    setEditing(p);
    setForm({ startDate: formatDateInput(p.startDate), endDate: p.endDate ? formatDateInput(p.endDate) : '', notes: p.notes || '' });
  };

  return (
    <div>
      <SectionHeader title="Period Tracker" />
      <div className="luna-card p-4 mb-5">
        <p className="font-semibold text-gray-700 text-sm mb-3">{editing ? '✏️ Edit Entry' : '+ Add Period'}</p>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Start Date *</label>
              <input type="date" className="luna-input" value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">End Date</label>
              <input type="date" className="luna-input" value={form.endDate}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Notes</label>
            <textarea className="luna-textarea" placeholder="Any notes..." value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving || !form.startDate} className="luna-btn flex-1">
              {saving ? 'Saving...' : editing ? 'Update' : 'Log Period'}
            </button>
            {editing && (
              <button onClick={() => { setEditing(null); setForm({ startDate: today(), endDate: '', notes: '' }); }}
                className="luna-btn-outline px-4">Cancel</button>
            )}
          </div>
        </div>
      </div>

      <p className="font-semibold text-gray-700 text-sm mb-3">History</p>
      {periods.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="text-4xl mb-2">🩸</p>
          <p className="text-sm">No periods logged yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {periods.map(p => (
            <div key={p._id} className="luna-card p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{formatDate(p.startDate)}</p>
                  {p.endDate && (
                    <p className="text-xs text-gray-400">to {formatDate(p.endDate)}</p>
                  )}
                  {p.notes && <p className="text-xs text-gray-500 mt-1">{p.notes}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(p)} className="p-2 rounded-xl" style={{ background: '#F3E8FF' }}>
                    <MdEdit size={16} color="#A78BFA" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="p-2 rounded-xl" style={{ background: '#FEE2E2' }}>
                    <MdDelete size={16} color="#EF4444" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Mood Tab
function MoodTab() {
  const { moods, setMoods } = useApp();
  const [selected, setSelected] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!selected) return;
    try {
      setSaving(true);
      const entry = await moodsAPI.create({ date, mood: selected, note });
      setMoods(prev => [entry, ...prev]);
      setSelected(''); setNote('');
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await moodsAPI.delete(id);
    setMoods(prev => prev.filter(m => m._id !== id));
  };

  return (
    <div>
      <SectionHeader title="Mood Tracker" />
      <div className="luna-card p-4 mb-5">
        <p className="font-semibold text-gray-700 text-sm mb-3">How are you feeling?</p>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {MOODS.map(mood => (
            <button key={mood.key}
              onClick={() => setSelected(mood.key)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                selected === mood.key ? 'ring-2 ring-purple-400' : ''
              }`}
              style={{ background: selected === mood.key ? mood.color : '#F9F5FF' }}>
              <span className="text-2xl">{mood.emoji}</span>
              <span className="text-xs text-gray-600 font-medium">{mood.label}</span>
            </button>
          ))}
        </div>
        <div className="mb-3">
          <label className="text-xs text-gray-400 mb-1 block">Date</label>
          <input type="date" className="luna-input" value={date}
            onChange={e => setDate(e.target.value)} />
        </div>
        <textarea className="luna-textarea mb-3" placeholder="Add a note..." value={note}
          onChange={e => setNote(e.target.value)} rows={2} />
        <button onClick={handleSave} disabled={!selected || saving} className="luna-btn w-full"
          style={{ opacity: !selected ? 0.5 : 1 }}>
          {saving ? 'Saving...' : 'Log Mood'}
        </button>
      </div>

      <p className="font-semibold text-gray-700 text-sm mb-3">Recent Moods</p>
      {moods.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="text-4xl mb-2">😊</p>
          <p className="text-sm">No moods logged yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {moods.slice(0, 20).map(m => {
            const mood = getMoodByKey(m.mood);
            return (
              <div key={m._id} className="luna-card p-3 flex items-center gap-3">
                <span className="text-2xl">{mood?.emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold text-gray-700 text-sm">{mood?.label}</p>
                  <p className="text-xs text-gray-400">{formatDate(m.date)}</p>
                  {m.note && <p className="text-xs text-gray-500 mt-0.5">{m.note}</p>}
                </div>
                <button onClick={() => handleDelete(m._id)} className="p-1.5 rounded-lg" style={{ background: '#FEE2E2' }}>
                  <MdDelete size={14} color="#EF4444" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Symptoms Tab
function SymptomsTab() {
  const { symptoms, setSymptoms } = useApp();
  const [selectedSymptom, setSelectedSymptom] = useState('');
  const [severity, setSeverity] = useState('mild');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!selectedSymptom) return;
    try {
      setSaving(true);
      const entry = await symptomsAPI.create({ date, symptom: selectedSymptom, severity, note });
      setSymptoms(prev => [entry, ...prev]);
      setSelectedSymptom(''); setNote('');
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await symptomsAPI.delete(id);
    setSymptoms(prev => prev.filter(s => s._id !== id));
  };

  const severityColors = { mild: '#FDE68A', moderate: '#FBB86F', severe: '#FCA5A5' };

  return (
    <div>
      <SectionHeader title="Symptom Tracker" />
      <div className="luna-card p-4 mb-5">
        <p className="font-semibold text-gray-700 text-sm mb-3">Select a symptom</p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {SYMPTOMS.map(s => (
            <button key={s.key}
              onClick={() => setSelectedSymptom(s.key)}
              className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium transition-all ${
                selectedSymptom === s.key ? 'ring-2 ring-purple-400' : ''
              }`}
              style={{ background: selectedSymptom === s.key ? '#F3E8FF' : '#F9F5FF', color: '#374151' }}>
              <span>{s.icon}</span> {s.label}
            </button>
          ))}
        </div>

        <p className="font-semibold text-gray-700 text-xs mb-2">Severity</p>
        <div className="flex gap-2 mb-3">
          {['mild', 'moderate', 'severe'].map(sev => (
            <button key={sev}
              onClick={() => setSeverity(sev)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                severity === sev ? 'text-gray-700' : 'text-gray-400 border border-gray-200'
              }`}
              style={{ background: severity === sev ? severityColors[sev] : 'white' }}>
              {sev}
            </button>
          ))}
        </div>

        <div className="mb-3">
          <label className="text-xs text-gray-400 mb-1 block">Date</label>
          <input type="date" className="luna-input" value={date}
            onChange={e => setDate(e.target.value)} />
        </div>
        <textarea className="luna-textarea mb-3" placeholder="Notes..." value={note}
          onChange={e => setNote(e.target.value)} rows={2} />
        <button onClick={handleSave} disabled={!selectedSymptom || saving} className="luna-btn w-full"
          style={{ opacity: !selectedSymptom ? 0.5 : 1 }}>
          {saving ? 'Saving...' : 'Log Symptom'}
        </button>
      </div>

      <p className="font-semibold text-gray-700 text-sm mb-3">Recent Symptoms</p>
      {symptoms.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="text-4xl mb-2">💊</p>
          <p className="text-sm">No symptoms logged yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {symptoms.slice(0, 20).map(s => {
            const sym = getSymptomByKey(s.symptom);
            return (
              <div key={s._id} className="luna-card p-3 flex items-center gap-3">
                <span className="text-xl">{sym?.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-700 text-sm">{sym?.label}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium capitalize"
                      style={{ background: severityColors[s.severity], color: '#374151' }}>
                      {s.severity}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{formatDate(s.date)}</p>
                </div>
                <button onClick={() => handleDelete(s._id)} className="p-1.5 rounded-lg" style={{ background: '#FEE2E2' }}>
                  <MdDelete size={14} color="#EF4444" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Flow Tab
function FlowTab() {
  const { flows, setFlows } = useApp();
  const [flowLevel, setFlowLevel] = useState('');
  const [padCount, setPadCount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!flowLevel) return;
    try {
      setSaving(true);
      const entry = await flowAPI.create({ date, flowLevel, padCount: padCount ? Number(padCount) : undefined, note });
      setFlows(prev => [entry, ...prev]);
      setFlowLevel(''); setPadCount(''); setNote('');
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await flowAPI.delete(id);
    setFlows(prev => prev.filter(f => f._id !== id));
  };

  return (
    <div>
      <SectionHeader title="Flow Tracker" />
      <div className="luna-card p-4 mb-5">
        <p className="font-semibold text-gray-700 text-sm mb-3">Flow Intensity</p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {FLOW_LEVELS.map(f => (
            <button key={f.key}
              onClick={() => setFlowLevel(f.key)}
              className={`flex items-center gap-2 p-3 rounded-xl transition-all ${
                flowLevel === f.key ? 'ring-2 ring-pink-400' : ''
              }`}
              style={{ background: flowLevel === f.key ? f.color : '#FFF5F8' }}>
              <span className="text-xl">{f.emoji}</span>
              <span className="font-medium text-gray-700 text-sm capitalize">{f.label}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Date</label>
            <input type="date" className="luna-input" value={date}
              onChange={e => setDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Pad count</label>
            <input type="number" className="luna-input" placeholder="e.g. 3" value={padCount}
              min={0} max={20}
              onChange={e => setPadCount(e.target.value)} />
          </div>
        </div>
        <textarea className="luna-textarea mb-3" placeholder="Notes..." value={note}
          onChange={e => setNote(e.target.value)} rows={2} />
        <button onClick={handleSave} disabled={!flowLevel || saving} className="luna-btn w-full"
          style={{ opacity: !flowLevel ? 0.5 : 1 }}>
          {saving ? 'Saving...' : 'Log Flow'}
        </button>
      </div>

      <p className="font-semibold text-gray-700 text-sm mb-3">Flow History</p>
      {flows.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="text-4xl mb-2">💧</p>
          <p className="text-sm">No flow entries yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {flows.slice(0, 20).map(f => {
            const flow = getFlowByKey(f.flowLevel);
            return (
              <div key={f._id} className="luna-card p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: flow?.color }}>
                  <span className="text-sm">{flow?.emoji}</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-700 text-sm capitalize">{f.flowLevel}</p>
                  <p className="text-xs text-gray-400">{formatDate(f.date)}{f.padCount ? ` · ${f.padCount} pads` : ''}</p>
                </div>
                <button onClick={() => handleDelete(f._id)} className="p-1.5 rounded-lg" style={{ background: '#FEE2E2' }}>
                  <MdDelete size={14} color="#EF4444" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Tracker() {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || 'period');

  useEffect(() => {
    if (tabParam) setActiveTab(tabParam);
  }, [tabParam]);

  const tabContent = {
    period: <PeriodTab />,
    mood: <MoodTab />,
    symptoms: <SymptomsTab />,
    flow: <FlowTab />,
  };

  return (
    <div className="px-4 pt-6 pb-4 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-semibold text-gray-800 mb-4">Track 🌸</h1>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-3 mb-5">
        {TABS.map(tab => (
          <button key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.key ? 'text-white shadow-md' : 'text-gray-500'
            }`}
            style={activeTab === tab.key
              ? { background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)' }
              : { background: '#F3E8FF' }}>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}>
          {tabContent[activeTab]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
