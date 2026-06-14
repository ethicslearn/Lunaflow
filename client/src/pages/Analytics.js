import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
  ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { useApp } from '../../context/AppContext';
import { MOODS, SYMPTOMS, FLOW_LEVELS, getMoodByKey } from '../../utils';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartOptions = (title) => ({
  responsive: true,
  plugins: {
    legend: { display: false },
    title: { display: false },
    tooltip: { backgroundColor: '#A78BFA', padding: 10, cornerRadius: 8 },
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: '#9CA3AF', font: { size: 11 } } },
    y: { grid: { color: '#F3E8FF' }, ticks: { color: '#9CA3AF', font: { size: 11 } } },
  },
});

export default function Analytics() {
  const { moods, symptoms, flows, periods } = useApp();

  // Mood trend (last 14 days)
  const moodData = useMemo(() => {
    const last14 = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d;
    });
    const moodValues = { happy: 5, excited: 5, calm: 4, tired: 2, sad: 2, stressed: 1, angry: 1 };
    const labels = last14.map(d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    const data = last14.map(d => {
      const m = moods.find(m => new Date(m.date).toDateString() === d.toDateString());
      return m ? moodValues[m.mood] || 3 : null;
    });
    return {
      labels,
      datasets: [{
        data,
        borderColor: '#A78BFA',
        backgroundColor: 'rgba(167,139,250,0.12)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#A78BFA',
        pointRadius: 4,
        spanGaps: true,
      }]
    };
  }, [moods]);

  // Symptom frequency
  const symptomData = useMemo(() => {
    const counts = {};
    symptoms.forEach(s => { counts[s.symptom] = (counts[s.symptom] || 0) + 1; });
    const sorted = SYMPTOMS.map(s => ({ key: s.key, label: s.label, count: counts[s.key] || 0 }))
      .sort((a, b) => b.count - a.count).slice(0, 6);
    return {
      labels: sorted.map(s => s.label),
      datasets: [{
        data: sorted.map(s => s.count),
        backgroundColor: ['#A78BFA', '#F9A8D4', '#C4B5FD', '#FBD0E7', '#DDD6FE', '#FDE68A'],
        borderRadius: 8,
      }]
    };
  }, [symptoms]);

  // Flow distribution
  const flowData = useMemo(() => {
    const counts = {};
    flows.forEach(f => { counts[f.flowLevel] = (counts[f.flowLevel] || 0) + 1; });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    return {
      labels: FLOW_LEVELS.map(f => f.label),
      datasets: [{
        data: FLOW_LEVELS.map(f => counts[f.key] || 0),
        backgroundColor: ['#FBD0E7', '#F9A8D4', '#EC4899', '#BE185D'],
        borderWidth: 0,
      }]
    };
  }, [flows]);

  // Cycle length trend
  const cycleLengthData = useMemo(() => {
    if (periods.length < 2) return null;
    const sorted = [...periods].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    const lengths = [];
    for (let i = 1; i < sorted.length; i++) {
      const days = Math.round((new Date(sorted[i].startDate) - new Date(sorted[i - 1].startDate)) / 86400000);
      lengths.push({ label: `Cycle ${i}`, days });
    }
    return {
      labels: lengths.map(l => l.label),
      datasets: [{
        data: lengths.map(l => l.days),
        borderColor: '#C4B5FD',
        backgroundColor: 'rgba(196,181,253,0.15)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#C4B5FD',
        pointRadius: 5,
      }]
    };
  }, [periods]);

  // Mood distribution for doughnut
  const moodDistData = useMemo(() => {
    const counts = {};
    moods.slice(0, 30).forEach(m => { counts[m.mood] = (counts[m.mood] || 0) + 1; });
    return {
      labels: MOODS.map(m => m.label),
      datasets: [{
        data: MOODS.map(m => counts[m.key] || 0),
        backgroundColor: ['#FDE68A', '#A7F3D0', '#BFDBFE', '#FECACA', '#FCA5A5', '#FBD0E7', '#DDD6FE'],
        borderWidth: 0,
      }]
    };
  }, [moods]);

  const avgCycle = useMemo(() => {
    if (periods.length < 2) return null;
    const sorted = [...periods].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    let total = 0;
    for (let i = 1; i < sorted.length; i++) {
      total += Math.round((new Date(sorted[i].startDate) - new Date(sorted[i - 1].startDate)) / 86400000);
    }
    return Math.round(total / (sorted.length - 1));
  }, [periods]);

  const cardAnim = (i) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { delay: i * 0.1 } }
  });

  return (
    <div className="px-4 pt-6 pb-4 max-w-md mx-auto">
      <h1 className="font-display text-2xl font-semibold text-gray-800 mb-4">Insights 📊</h1>

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Periods', value: periods.length, color: '#F9A8D4' },
          { label: 'Avg Cycle', value: avgCycle ? `${avgCycle}d` : '—', color: '#C4B5FD' },
          { label: 'Moods', value: moods.length, color: '#FDE68A' },
        ].map(({ label, value, color }, i) => (
          <motion.div key={label} {...cardAnim(i)} className="luna-card p-3 text-center">
            <p className="text-xl font-bold" style={{ color }}>{value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Mood Trend */}
      <motion.div {...cardAnim(1)} className="luna-card p-4 mb-4">
        <p className="font-semibold text-gray-700 text-sm mb-3">Mood Trend (14 days)</p>
        {moods.length > 0 ? (
          <Line data={moodData} options={{
            ...chartOptions(),
            scales: {
              ...chartOptions().scales,
              y: { ...chartOptions().scales?.y, min: 0, max: 6, ticks: { display: false }, grid: { color: '#F3E8FF' } }
            }
          }} height={120} />
        ) : (
          <p className="text-center text-gray-400 text-sm py-6">Log moods to see trends</p>
        )}
      </motion.div>

      {/* Symptom Frequency */}
      <motion.div {...cardAnim(2)} className="luna-card p-4 mb-4">
        <p className="font-semibold text-gray-700 text-sm mb-3">Symptom Frequency</p>
        {symptoms.length > 0 ? (
          <Bar data={symptomData} options={chartOptions()} height={130} />
        ) : (
          <p className="text-center text-gray-400 text-sm py-6">Log symptoms to see frequency</p>
        )}
      </motion.div>

      {/* Mood Distribution */}
      <motion.div {...cardAnim(3)} className="luna-card p-4 mb-4">
        <p className="font-semibold text-gray-700 text-sm mb-3">Mood Distribution</p>
        {moods.length > 0 ? (
          <div className="flex items-center gap-4">
            <div style={{ width: 140, height: 140 }}>
              <Doughnut data={moodDistData} options={{ plugins: { legend: { display: false }, tooltip: { enabled: true } }, cutout: '65%' }} />
            </div>
            <div className="flex-1 space-y-1.5">
              {MOODS.filter(m => moods.some(log => log.mood === m.key)).map((m, i) => (
                <div key={m.key} className="flex items-center gap-2">
                  <span className="text-sm">{m.emoji}</span>
                  <span className="text-xs text-gray-600">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-400 text-sm py-6">Log moods to see distribution</p>
        )}
      </motion.div>

      {/* Flow Distribution */}
      <motion.div {...cardAnim(4)} className="luna-card p-4 mb-4">
        <p className="font-semibold text-gray-700 text-sm mb-3">Flow Distribution</p>
        {flows.length > 0 ? (
          <Bar data={flowData} options={chartOptions()} height={100} />
        ) : (
          <p className="text-center text-gray-400 text-sm py-6">Log flow to see distribution</p>
        )}
      </motion.div>

      {/* Cycle Length Trend */}
      {cycleLengthData && (
        <motion.div {...cardAnim(5)} className="luna-card p-4 mb-4">
          <p className="font-semibold text-gray-700 text-sm mb-3">Cycle Length Trend</p>
          <Line data={cycleLengthData} options={chartOptions()} height={120} />
        </motion.div>
      )}
    </div>
  );
}
