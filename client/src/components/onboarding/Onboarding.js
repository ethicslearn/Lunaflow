import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { THEMES, formatDateInput, today } from '../../utils';

const steps = ['name', 'lastPeriod', 'cycleLength', 'periodLength', 'theme'];

const CYCLE_OPTIONS = [21, 24, 28, 30, 32];
const PERIOD_OPTIONS = [3, 4, 5, 6, 7];

export default function Onboarding() {
  const { saveProfile } = useApp();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({
    name: '',
    nickname: '',
    lastPeriodStart: today(),
    cycleLength: 28,
    periodLength: 5,
    theme: 'moonlight',
  });

  const next = () => setStep(s => Math.min(s + 1, steps.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const handleFinish = async () => {
    try {
      setSaving(true);
      await saveProfile({ ...data, onboardingComplete: true });
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return data.name.trim().length > 0;
    return true;
  };

  const slideVariants = {
    enter: { x: 60, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -60, opacity: 0 },
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'linear-gradient(160deg, #FFF7FB 0%, #F3E8FF 100%)' }}>

      {/* Logo */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8">
        <div className="text-5xl mb-2">🌙</div>
        <h1 className="font-display text-3xl font-semibold" style={{ color: '#A78BFA' }}>LunaFlow</h1>
        <p className="text-sm mt-1" style={{ color: '#9CA3AF' }}>Track Your Flow, Know Your Rhythm</p>
      </motion.div>

      {/* Progress dots */}
      <div className="flex gap-2 mb-8">
        {steps.map((_, i) => (
          <div key={i} className="h-2 rounded-full transition-all duration-300"
            style={{
              width: i === step ? 24 : 8,
              background: i <= step ? '#A78BFA' : '#E9D5FF'
            }} />
        ))}
      </div>

      {/* Card */}
      <div className="luna-card p-8 w-full max-w-sm overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={step} variants={slideVariants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}>

            {/* Step 0: Name */}
            {step === 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-gray-800 mb-1">Hello there! 👋</h2>
                <p className="text-gray-500 text-sm mb-6">What should we call you?</p>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Your name *</label>
                    <input className="luna-input" placeholder="e.g. Priya" value={data.name}
                      onChange={e => setData(d => ({ ...d, name: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Nickname (optional)</label>
                    <input className="luna-input" placeholder="e.g. Moon, Pihu" value={data.nickname}
                      onChange={e => setData(d => ({ ...d, nickname: e.target.value }))} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Last Period */}
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-gray-800 mb-1">Period History 🩸</h2>
                <p className="text-gray-500 text-sm mb-6">When did your last period start?</p>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Start date</label>
                  <input type="date" className="luna-input" value={data.lastPeriodStart}
                    max={today()}
                    onChange={e => setData(d => ({ ...d, lastPeriodStart: e.target.value }))} />
                </div>
              </div>
            )}

            {/* Step 2: Cycle Length */}
            {step === 2 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-gray-800 mb-1">Your Cycle 🔄</h2>
                <p className="text-gray-500 text-sm mb-6">How long is your cycle usually?</p>
                <div className="grid grid-cols-3 gap-2">
                  {CYCLE_OPTIONS.map(opt => (
                    <button key={opt}
                      onClick={() => setData(d => ({ ...d, cycleLength: opt }))}
                      className={`py-3 rounded-xl text-sm font-semibold transition-all ${
                        data.cycleLength === opt
                          ? 'text-white shadow-md' : 'text-gray-600 border border-purple-100'
                      }`}
                      style={data.cycleLength === opt
                        ? { background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)' }
                        : { background: '#F9F5FF' }}>
                      {opt} days
                    </button>
                  ))}
                  <div className="col-span-3">
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Or enter custom</label>
                    <input type="number" className="luna-input" min={18} max={45}
                      placeholder="Custom days"
                      onChange={e => setData(d => ({ ...d, cycleLength: Number(e.target.value) }))} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Period Length */}
            {step === 3 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-gray-800 mb-1">Period Duration ✨</h2>
                <p className="text-gray-500 text-sm mb-6">How many days does your period usually last?</p>
                <div className="grid grid-cols-3 gap-2">
                  {PERIOD_OPTIONS.map(opt => (
                    <button key={opt}
                      onClick={() => setData(d => ({ ...d, periodLength: opt }))}
                      className={`py-3 rounded-xl text-sm font-semibold transition-all ${
                        data.periodLength === opt ? 'text-white shadow-md' : 'text-gray-600 border border-purple-100'
                      }`}
                      style={data.periodLength === opt
                        ? { background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)' }
                        : { background: '#F9F5FF' }}>
                      {opt} days
                    </button>
                  ))}
                  <div className="col-span-3">
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Or enter custom</label>
                    <input type="number" className="luna-input" min={1} max={15}
                      placeholder="Custom days"
                      onChange={e => setData(d => ({ ...d, periodLength: Number(e.target.value) }))} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Theme */}
            {step === 4 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-gray-800 mb-1">Your Vibe 🎨</h2>
                <p className="text-gray-500 text-sm mb-6">Choose a theme that feels like you</p>
                <div className="space-y-3">
                  {THEMES.map(theme => (
                    <button key={theme.key}
                      onClick={() => setData(d => ({ ...d, theme: theme.key }))}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all border-2 ${
                        data.theme === theme.key ? 'border-purple-400' : 'border-transparent'
                      }`}
                      style={{ background: data.theme === theme.key ? '#F9F5FF' : '#FAFAFA' }}>
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${theme.gradient}`} />
                      <span className="font-medium text-gray-700 text-sm">{theme.label}</span>
                      {data.theme === theme.key && (
                        <span className="ml-auto text-purple-500">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-6 w-full max-w-sm">
        {step > 0 && (
          <button onClick={back} className="luna-btn-outline flex-1">← Back</button>
        )}
        {step < steps.length - 1 ? (
          <button onClick={next} disabled={!canProceed()}
            className="luna-btn flex-1"
            style={{ opacity: canProceed() ? 1 : 0.5 }}>
            Continue →
          </button>
        ) : (
          <button onClick={handleFinish} disabled={saving} className="luna-btn flex-1">
            {saving ? '✨ Setting up...' : "Let's go! 🌙"}
          </button>
        )}
      </div>
    </div>
  );
}
