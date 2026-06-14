import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { profileAPI, periodsAPI, moodsAPI, symptomsAPI, flowAPI, journalAPI } from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

export const AppProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [moods, setMoods] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [flows, setFlows] = useState([]);
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onboardingDone, setOnboardingDone] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [prof, perds, moods_, syms, fls, jrns] = await Promise.allSettled([
        profileAPI.get(),
        periodsAPI.getAll(),
        moodsAPI.getAll(),
        symptomsAPI.getAll(),
        flowAPI.getAll(),
        journalAPI.getAll(),
      ]);

      if (prof.status === 'fulfilled' && prof.value) {
        setProfile(prof.value);
        setOnboardingDone(prof.value.onboardingComplete);
      }
      if (perds.status === 'fulfilled') setPeriods(perds.value || []);
      if (moods_.status === 'fulfilled') setMoods(moods_.value || []);
      if (syms.status === 'fulfilled') setSymptoms(syms.value || []);
      if (fls.status === 'fulfilled') setFlows(fls.value || []);
      if (jrns.status === 'fulfilled') setJournals(jrns.value || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Apply theme
  useEffect(() => {
    if (profile?.theme) {
      document.documentElement.setAttribute('data-theme', profile.theme);
    }
  }, [profile?.theme]);

  const saveProfile = async (data) => {
    const saved = await profileAPI.save({ ...data, onboardingComplete: true });
    setProfile(saved);
    setOnboardingDone(true);
    return saved;
  };

  const updateProfile = async (data) => {
    const updated = await profileAPI.update(data);
    setProfile(updated);
    return updated;
  };

  // Cycle calculation utility
  const getCycleInfo = useCallback(() => {
    if (!profile) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sortedPeriods = [...periods].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    const lastPeriod = sortedPeriods[0];

    if (!lastPeriod) return null;

    const lastStart = new Date(lastPeriod.startDate);
    lastStart.setHours(0, 0, 0, 0);

    // Calculate average cycle length
    let avgCycle = profile.cycleLength || 28;
    if (sortedPeriods.length >= 2) {
      const diffs = [];
      for (let i = 0; i < sortedPeriods.length - 1; i++) {
        const d1 = new Date(sortedPeriods[i].startDate);
        const d2 = new Date(sortedPeriods[i + 1].startDate);
        diffs.push(Math.round((d1 - d2) / (1000 * 60 * 60 * 24)));
      }
      avgCycle = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
    }

    const cycleDay = Math.floor((today - lastStart) / (1000 * 60 * 60 * 24)) + 1;
    const nextPeriodDate = new Date(lastStart);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + avgCycle);

    const daysUntilNext = Math.ceil((nextPeriodDate - today) / (1000 * 60 * 60 * 24));

    // Determine cycle phase
    let phase = 'follicular';
    if (cycleDay <= (profile.periodLength || 5)) phase = 'menstrual';
    else if (cycleDay >= 12 && cycleDay <= 16) phase = 'ovulation';
    else if (cycleDay >= 20) phase = 'luteal';

    return { cycleDay, nextPeriodDate, daysUntilNext, avgCycle, phase, lastPeriod };
  }, [periods, profile]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    const name = profile?.nickname || profile?.name || 'there';
    if (hour >= 5 && hour < 12) return `Good morning, ${name} 🌸`;
    if (hour >= 12 && hour < 17) return `Good afternoon, ${name} ☀️`;
    if (hour >= 17 && hour < 21) return `Good evening, ${name} 🌙`;
    return `Welcome back, ${name} 💜`;
  };

  const getTodayMood = () => {
    const today = new Date().toDateString();
    return moods.find(m => new Date(m.date).toDateString() === today);
  };

  const getTodaySymptoms = () => {
    const today = new Date().toDateString();
    return symptoms.filter(s => new Date(s.date).toDateString() === today);
  };

  const value = {
    profile, setProfile, loading,
    periods, setPeriods,
    moods, setMoods,
    symptoms, setSymptoms,
    flows, setFlows,
    journals, setJournals,
    onboardingDone, setOnboardingDone,
    saveProfile, updateProfile,
    getCycleInfo, getGreeting,
    getTodayMood, getTodaySymptoms,
    loadData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
