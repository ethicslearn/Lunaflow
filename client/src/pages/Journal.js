import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { journalAPI } from '../../services/api';
import { formatDate, today } from '../../utils';
import { MdDelete, MdEdit, MdSearch, MdClose } from 'react-icons/md';

export default function Journal() {
  const { journals, setJournals } = useApp();
  const [searchParams] = useSearchParams();
  const [showForm, setShowForm] = useState(searchParams.get('new') === '1');
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ title: '', content: '', date: today() });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === '1') setShowForm(true);
  }, [searchParams]);

  const filtered = journals.filter(j =>
    !search || j.content.toLowerCase().includes(search.toLowerCase()) ||
    (j.title && j.title.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSave = async () => {
    if (!form.content.trim()) return;
    try {
      setSaving(true);
      if (editing) {
        const updated = await journalAPI.update(editing._id, form);
        setJournals(prev => prev.map(j => j._id === editing._id ? updated : j));
        setEditing(null);
      } else {
        const created = await journalAPI.create(form);
        setJournals(prev => [created, ...prev]);
      }
      setForm({ title: '', content: '', date: today() });
      setShowForm(false);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleEdit = (j) => {
    setEditing(j);
    setForm({ title: j.title || '', content: j.content, date: j.date ? j.date.split('T')[0] : today() });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this journal entry?')) return;
    await journalAPI.delete(id);
    setJournals(prev => prev.filter(j => j._id !== id));
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditing(null);
    setForm({ title: '', content: '', date: today() });
  };

  return (
    <div className="px-4 pt-6 pb-4 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-2xl font-semibold text-gray-800">Journal ✍️</h1>
        <button onClick={() => setShowForm(true)} className="luna-btn text-sm px-4 py-2">
          + New Entry
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <MdSearch size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="luna-input pl-9" placeholder="Search entries..."
          value={search} onChange={e => setSearch(e.target.value)} />
        {search && (
          <button className="absolute right-3 top-1/2 -translate-y-1/2"
            onClick={() => setSearch('')}>
            <MdClose size={18} className="text-gray-400" />
          </button>
        )}
      </div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="luna-card p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-gray-700 text-sm">
                  {editing ? '✏️ Edit Entry' : '+ New Entry'}
                </p>
                <button onClick={handleCancel} className="text-gray-400"><MdClose size={20} /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Date</label>
                  <input type="date" className="luna-input" value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Title (optional)</label>
                  <input className="luna-input" placeholder="Give this entry a title..."
                    value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Your thoughts *</label>
                  <textarea className="luna-textarea" rows={6}
                    placeholder="What's on your mind today? How are you feeling? ✨"
                    value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving || !form.content.trim()} className="luna-btn flex-1">
                    {saving ? 'Saving...' : editing ? 'Update Entry' : 'Save Entry'}
                  </button>
                  <button onClick={handleCancel} className="luna-btn-outline px-4">Cancel</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-5xl mb-3">📔</p>
          <p className="font-medium text-gray-500">
            {search ? 'No entries found' : 'Your journal is empty'}
          </p>
          <p className="text-sm mt-1">
            {search ? 'Try a different search' : 'Start writing your first entry'}
          </p>
          {!search && !showForm && (
            <button onClick={() => setShowForm(true)} className="luna-btn mt-4 px-6">
              Write Something ✍️
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((j, i) => (
            <motion.div key={j._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
              className="luna-card p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{formatDate(j.date)}</p>
                  {j.title && <p className="font-semibold text-gray-800 text-sm">{j.title}</p>}
                </div>
                <div className="flex gap-1.5 flex-shrink-0 ml-2">
                  <button onClick={() => handleEdit(j)} className="p-2 rounded-xl" style={{ background: '#F3E8FF' }}>
                    <MdEdit size={15} color="#A78BFA" />
                  </button>
                  <button onClick={() => handleDelete(j._id)} className="p-2 rounded-xl" style={{ background: '#FEE2E2' }}>
                    <MdDelete size={15} color="#EF4444" />
                  </button>
                </div>
              </div>
              <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">{j.content}</p>
              {j.content.length > 150 && (
                <p className="text-xs text-purple-400 mt-1 font-medium">Read more</p>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
