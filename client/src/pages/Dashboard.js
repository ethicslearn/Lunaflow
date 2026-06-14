import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatDate, CYCLE_PHASES, getMoodByKey, MOODS } from '../../utils';
import { moodsAPI } from '../../services/api';
import { MdSettings } from 'react-icons/md';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' } }),
};

export default function Dashboard() {
  const { profile, getGreeting, getCycleInfo, getTodayMood, getTodaySymptoms, journals, moods, setMoods } = useApp();
  const [quickMood, setQuickMood] = useState(null);
  const [savingMood, setSavingMood] = useState(false);
  const navigate = useNavigate();

  const cycleInfo = getCycleInfo();
  const todayMood = getTodayMood();
  const todaySymptoms = getTodaySymptoms();
  const recentJournal = journals[0];
  const phase = cycleInfo ? CYCLE_PHASES[cycleInfo.phase] : null;

  const handleQuickMood = async (mood) => {
    if (savingMood) return;
    try {
      setSavingMood(true);
      setQuickMood(mood);
      const entry = await moodsAPI.create({ date: new Date(), mood });
      setMoods(prev => [entry, ...prev.filter(m => new Date(m.date).toDateString() !== new Date().toDateString())]);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingMood(false);
    }
  };

  const currentMood = todayMood || (quickMood ? getMoodByKey(quickMood) : null);

  return (
    <div className="px-4 pt-6 pb-4 max-w-md mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs text-gray-400 font-medium mb-0.5">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="font-display text-xl font-semibold text-gray-800">{getGreeting()}</h1>
        </div>
        <button onClick={() => navigate('/settings')}
          className="p-2 rounded-xl" style={{ background: '#F3E8FF' }}>
          <MdSettings size={20} color="#A78BFA" />
        </button>
      </motion.div>

      {/* Cycle Phase Hero Card */}
      {cycleInfo ? (
        <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible"
          className="rounded-3xl p-5 mb-4 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #A78BFA 0%, #F9A8D4 100%)' }}>
          {/* Decorative circles */}
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-20"
            style={{ background: 'white' }} />
          <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full opacity-15"
            style={{ background: 'white' }} />

          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-white/80 text-xs font-medium mb-0.5">Current Cycle</p>
                <p className="text-3xl font-bold">Day {cycleInfo.cycleDay}</p>
              </div>
              <div className="text-right">
                <p className="text-white/80 text-xs font-medium mb-0.5">Next Period</p>
                <p className="text-sm font-semibold">{formatDate(cycleInfo.nextPeriodDate)}</p>
              </div>
            </div>
            <div className="bg-white/20 rounded-2xl px-4 py-3">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-white/80 text-xs">{phase?.label}</p>
                  <p className="text-white text-xs mt-0.5 max-w-44">{phase?.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{Math.max(0, cycleInfo.daysUntilNext)}</p>
                  <p className="text-white/80 text-xs">days away</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible"
          className="rounded-3xl p-5 mb-4"
          style={{ background: 'linear-gradient(135deg, #A78BFA 0%, #F9A8D4 100%)' }}>
          <p className="text-white text-center">
            Log your first period to see cycle insights ✨
          </p>
          <button onClick={() => navigate('/tracker')}
            className="mt-3 w-full bg-white/20 text-white py-2 rounded-xl text-sm font-medium">
            Add Period →
          </button>
        </motion.div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible"
          className="luna-card p-4">
          <p className="text-xs text-gray-400 mb-1">Avg Cycle</p>
          <p className="text-2xl font-bold" style={{ color: '#A78BFA' }}>
            {cycleInfo?.avgCycle || profile?.cycleLength || 28}
          </p>
          <p className="text-xs text-gray-400">days</p>
        </motion.div>
        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible"
          className="luna-card p-4">
          <p className="text-xs text-gray-400 mb-1">Period Length</p>
          <p className="text-2xl font-bold" style={{ color: '#F9A8D4' }}>
            {profile?.periodLength || 5}
          </p>
          <p className="text-xs text-gray-400">days</p>
        </motion.div>
      </div>

      {/* Daily Check-In */}
      <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible"
        className="luna-card p-4 mb-4">
        <p className="font-semibold text-gray-700 text-sm mb-3">How are you feeling today?</p>
        {(todayMood || quickMood) ? (
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F9F5FF' }}>
            <span className="text-3xl">{getMoodByKey(todayMood?.mood || quickMood)?.emoji}</span>
            <div>
              <p className="font-semibold text-gray-700">{getMoodByKey(todayMood?.mood || quickMood)?.label}</p>
              <p className="text-xs text-gray-400">Logged today</p>
            </div>
            <button onClick={() => navigate('/tracker?tab=mood')}
              className="ml-auto text-xs text-purple-400 font-medium">Edit</button>
          </div>
        ) : (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {MOODS.slice(0, 5).map(mood => (
              <button key={mood.key}
                onClick={() => handleQuickMood(mood.key)}
                className="flex-shrink-0 flex flex-col items-center gap-1 p-2 rounded-xl transition-all"
                style={{ background: quickMood === mood.key ? mood.color : '#F9F5FF', minWidth: 56 }}>
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-xs text-gray-500">{mood.label}</span>
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Symptoms Today */}
      {todaySymptoms.length > 0 && (
        <motion.div custom={3} variants={cardVariants} initial="hidden" animate="visible"
          className="luna-card p-4 mb-4">
          <div className="flex justify-between items-center mb-2">
            <p className="font-semibold text-gray-700 text-sm">Today's Symptoms</p>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
              style={{ background: '#A78BFA' }}>{todaySymptoms.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {todaySymptoms.map(s => (
              <span key={s._id} className="text-xs px-3 py-1 rounded-full font-medium"
                style={{ background: '#F3E8FF', color: '#A78BFA' }}>
                {s.symptom}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Journal */}
      {recentJournal && (
        <motion.div custom={4} variants={cardVariants} initial="hidden" animate="visible"
          className="luna-card p-4 mb-4" onClick={() => navigate('/journal')}
          style={{ cursor: 'pointer' }}>
          <div className="flex justify-between items-center mb-2">
            <p className="font-semibold text-gray-700 text-sm">✍️ Recent Journal</p>
            <p className="text-xs text-gray-400">{formatDate(recentJournal.date)}</p>
          </div>
          {recentJournal.title && (
            <p className="font-medium text-gray-700 text-sm mb-1">{recentJournal.title}</p>
          )}
          <p className="text-gray-500 text-sm line-clamp-2">{recentJournal.content}</p>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible">
        <p className="font-semibold text-gray-700 text-sm mb-3">Quick Actions</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: '🩸 Log Period', to: '/tracker?tab=period', color: '#FBD0E7' },
            { label: '💧 Log Flow', to: '/tracker?tab=flow', color: '#DDD6FE' },
            { label: '😣 Symptoms', to: '/tracker?tab=symptoms', color: '#FEF3C7' },
            { label: '✍️ Journal', to: '/journal?new=1', color: '#ECFDF5' },
          ].map(({ label, to, color }) => (
            <button key={to} onClick={() => navigate(to)}
              className="p-4 rounded-2xl text-left font-medium text-gray-700 text-sm transition-all active:scale-95"
              style={{ background: color }}>
              {label}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
