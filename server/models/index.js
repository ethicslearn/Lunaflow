const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  nickname: { type: String, trim: true },
  theme: { type: String, default: 'moonlight', enum: ['moonlight', 'blossom', 'softpurple', 'ocean'] },
  cycleLength: { type: Number, default: 28 },
  periodLength: { type: Number, default: 5 },
  lastPeriodStart: { type: Date },
  onboardingComplete: { type: Boolean, default: false },
}, { timestamps: true });

const PeriodSchema = new mongoose.Schema({
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  notes: { type: String, trim: true },
}, { timestamps: true });

const MoodLogSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  mood: { type: String, required: true, enum: ['happy', 'calm', 'sad', 'stressed', 'angry', 'excited', 'tired'] },
  note: { type: String, trim: true },
}, { timestamps: true });

const SymptomSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  symptom: { type: String, required: true, enum: ['cramps', 'headache', 'bloating', 'acne', 'fatigue', 'backPain', 'nausea', 'breastTenderness'] },
  severity: { type: String, required: true, enum: ['mild', 'moderate', 'severe'] },
  note: { type: String, trim: true },
}, { timestamps: true });

const FlowLogSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  flowLevel: { type: String, required: true, enum: ['spotting', 'light', 'medium', 'heavy'] },
  padCount: { type: Number },
  note: { type: String, trim: true },
}, { timestamps: true });

const JournalSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  content: { type: String, required: true },
  title: { type: String, trim: true },
}, { timestamps: true });

module.exports = {
  Profile: mongoose.model('Profile', ProfileSchema),
  Period: mongoose.model('Period', PeriodSchema),
  MoodLog: mongoose.model('MoodLog', MoodLogSchema),
  Symptom: mongoose.model('Symptom', SymptomSchema),
  FlowLog: mongoose.model('FlowLog', FlowLogSchema),
  Journal: mongoose.model('Journal', JournalSchema),
};
