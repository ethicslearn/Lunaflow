import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { formatDate, getMoodByKey, getSymptomByKey } from '../../utils';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function CalendarPage() {
  const { periods, moods, symptoms, flows, getCycleInfo, profile } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Build calendar data
  const calendarData = useMemo(() => {
    const data = {};

    // Mark period days
    periods.forEach(p => {
      const start = new Date(p.startDate);
      start.setHours(0, 0, 0, 0);
      const end = p.endDate ? new Date(p.endDate) : new Date(start.getTime() + (profile?.periodLength || 5) * 86400000);
      end.setHours(0, 0, 0, 0);
      const curr = new Date(start);
      while (curr <= end) {
        const key = curr.toDateString();
        data[key] = { ...data[key], period: true };
        curr.setDate(curr.getDate() + 1);
      }
    });

    // Mark predicted period days
    const cycleInfo = getCycleInfo();
    if (cycleInfo) {
      const pred = new Date(cycleInfo.nextPeriodDate);
      pred.setHours(0, 0, 0, 0);
      for (let i = 0; i < (profile?.periodLength || 5); i++) {
        const d = new Date(pred);
        d.setDate(d.getDate() + i);
        const key = d.toDateString();
        if (!data[key]?.period) {
          data[key] = { ...data[key], predicted: true };
        }
      }
    }

    // Mood entries
    moods.forEach(m => {
      const key = new Date(m.date).toDateString();
      data[key] = { ...data[key], mood: m.mood };
    });

    // Symptom entries
    symptoms.forEach(s => {
      const key = new Date(s.date).toDateString();
      data[key] = { ...data[key], hasSymptom: true };
    });

    return data;
  }, [periods, moods, symptoms, getCycleInfo, profile]);

  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (y, m) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDay(year, month);

  const prevMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1));
  const nextMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1));

  const getDateInfo = (day) => {
    const d = new Date(year, month, day);
    return calendarData[d.toDateString()] || {};
  };

  const getSelectedDateDetails = () => {
    if (!selectedDate) return null;
    const key = selectedDate.toDateString();
    const dayMoods = moods.filter(m => new Date(m.date).toDateString() === key);
    const daySymptoms = symptoms.filter(s => new Date(s.date).toDateString() === key);
    const dayFlows = flows.filter(f => new Date(f.date).toDateString() === key);
    const info = calendarData[key] || {};
    return { moods: dayMoods, symptoms: daySymptoms, flows: dayFlows, info };
  };

  const details = getSelectedDateDetails();
  const today = new Date();

  return (
    <div className="px-4 pt-6 pb-4 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-semibold text-gray-800 mb-4">Calendar 📅</h1>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-4">
        {[
          { color: '#F9A8D4', label: 'Period' },
          { color: '#DDD6FE', label: 'Predicted' },
          { color: '#FDE68A', label: 'Mood' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: color }} />
            <span className="text-xs text-gray-500">{label}</span>
          </div>
        ))}
      </div>

      {/* Calendar Card */}
      <div className="luna-card p-4 mb-4">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-purple-50">
            <span className="text-purple-400 font-bold">‹</span>
          </button>
          <h2 className="font-semibold text-gray-800">{MONTHS[month]} {year}</h2>
          <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-purple-50">
            <span className="text-purple-400 font-bold">›</span>
          </button>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map(d => (
            <div key={d} className="text-center text-xs text-gray-400 font-semibold py-1">{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-y-1">
          {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
            const info = getDateInfo(day);
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === today.toDateString();
            const isSelected = selectedDate?.toDateString() === date.toDateString();

            return (
              <motion.button key={day}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedDate(date)}
                className="relative flex flex-col items-center py-1.5 rounded-xl transition-all"
                style={{
                  background: isSelected ? '#A78BFA' : info.period ? '#FBD0E7' : info.predicted ? '#EDE9FE' : 'transparent',
                  color: isSelected ? 'white' : isToday ? '#A78BFA' : '#374151',
                }}>
                <span className={`text-sm font-medium ${isToday && !isSelected ? 'font-bold' : ''}`}>{day}</span>
                <div className="flex gap-0.5 mt-0.5 h-1.5">
                  {info.mood && <div className="w-1 h-1 rounded-full" style={{ background: '#FDE68A' }} />}
                  {info.hasSymptom && <div className="w-1 h-1 rounded-full" style={{ background: '#C4B5FD' }} />}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Details */}
      <AnimatePresence>
        {selectedDate && details && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="luna-card p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-800">{formatDate(selectedDate)}</h3>
                <button onClick={() => setSelectedDate(null)} className="text-gray-400 text-lg">×</button>
              </div>

              {details.info.period && (
                <div className="flex items-center gap-2 mb-2 p-2 rounded-xl" style={{ background: '#FFF0F5' }}>
                  <span>🩸</span><span className="text-sm text-gray-600">Period day</span>
                </div>
              )}
              {details.info.predicted && !details.info.period && (
                <div className="flex items-center gap-2 mb-2 p-2 rounded-xl" style={{ background: '#EDE9FE' }}>
                  <span>🌸</span><span className="text-sm text-gray-600">Predicted period</span>
                </div>
              )}
              {details.moods.map(m => (
                <div key={m._id} className="flex items-center gap-2 mb-2 p-2 rounded-xl" style={{ background: '#FFF9E6' }}>
                  <span>{getMoodByKey(m.mood)?.emoji}</span>
                  <span className="text-sm text-gray-600">{getMoodByKey(m.mood)?.label}</span>
                  {m.note && <span className="text-xs text-gray-400">· {m.note}</span>}
                </div>
              ))}
              {details.symptoms.map(s => (
                <div key={s._id} className="flex items-center gap-2 mb-2 p-2 rounded-xl" style={{ background: '#F5F3FF' }}>
                  <span>💊</span>
                  <span className="text-sm text-gray-600 capitalize">{s.symptom} · {s.severity}</span>
                </div>
              ))}
              {details.flows.map(f => (
                <div key={f._id} className="flex items-center gap-2 mb-2 p-2 rounded-xl" style={{ background: '#FFF0F5' }}>
                  <span>💧</span>
                  <span className="text-sm text-gray-600 capitalize">{f.flowLevel} flow{f.padCount ? ` · ${f.padCount} pads` : ''}</span>
                </div>
              ))}
              {!details.info.period && !details.info.predicted && details.moods.length === 0 && details.symptoms.length === 0 && details.flows.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-2">No entries for this day</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
