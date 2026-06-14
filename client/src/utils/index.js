export const formatDate = (date, opts = {}) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', ...opts
  });
};

export const formatDateInput = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const today = () => formatDateInput(new Date());

export const MOODS = [
  { key: 'happy', label: 'Happy', emoji: '😊', color: '#FDE68A' },
  { key: 'calm', label: 'Calm', emoji: '😌', color: '#A7F3D0' },
  { key: 'sad', label: 'Sad', emoji: '😔', color: '#BFDBFE' },
  { key: 'stressed', label: 'Stressed', emoji: '😣', color: '#FECACA' },
  { key: 'angry', label: 'Angry', emoji: '😠', color: '#FCA5A5' },
  { key: 'excited', label: 'Excited', emoji: '😍', color: '#FBD0E7' },
  { key: 'tired', label: 'Tired', emoji: '😴', color: '#DDD6FE' },
];

export const SYMPTOMS = [
  { key: 'cramps', label: 'Cramps', icon: '🌀' },
  { key: 'headache', label: 'Headache', icon: '💫' },
  { key: 'bloating', label: 'Bloating', icon: '🫧' },
  { key: 'acne', label: 'Acne', icon: '✨' },
  { key: 'fatigue', label: 'Fatigue', icon: '💤' },
  { key: 'backPain', label: 'Back Pain', icon: '🎯' },
  { key: 'nausea', label: 'Nausea', icon: '🌊' },
  { key: 'breastTenderness', label: 'Breast Tenderness', icon: '🩷' },
];

export const FLOW_LEVELS = [
  { key: 'spotting', label: 'Spotting', color: '#FBD0E7', emoji: '🩸' },
  { key: 'light', label: 'Light', color: '#F9A8D4', emoji: '🩸' },
  { key: 'medium', label: 'Medium', color: '#EC4899', emoji: '🩸' },
  { key: 'heavy', label: 'Heavy', color: '#BE185D', emoji: '🩸' },
];

export const THEMES = [
  { key: 'moonlight', label: 'Moonlight Lavender', gradient: 'from-purple-400 to-pink-300', primary: '#A78BFA' },
  { key: 'blossom', label: 'Blossom Pink', gradient: 'from-pink-400 to-rose-300', primary: '#F472B6' },
  { key: 'softpurple', label: 'Soft Purple', gradient: 'from-violet-500 to-purple-400', primary: '#8B5CF6' },
  { key: 'ocean', label: 'Ocean Blue', gradient: 'from-blue-400 to-cyan-300', primary: '#60A5FA' },
];

export const CYCLE_PHASES = {
  menstrual: { label: 'Menstrual Phase', color: '#F9A8D4', description: 'Your period is here. Rest and be gentle with yourself.' },
  follicular: { label: 'Follicular Phase', color: '#C4B5FD', description: 'Energy is building. Great time for new beginnings.' },
  ovulation: { label: 'Ovulation Phase', color: '#FDE68A', description: 'Peak energy and confidence. You\'re glowing!' },
  luteal: { label: 'Luteal Phase', color: '#DDD6FE', description: 'Wind down and focus on self-care.' },
};

export const getMoodByKey = (key) => MOODS.find(m => m.key === key);
export const getSymptomByKey = (key) => SYMPTOMS.find(s => s.key === key);
export const getFlowByKey = (key) => FLOW_LEVELS.find(f => f.key === key);

export const exportData = (data) => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lunaflow-backup-${today()}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
