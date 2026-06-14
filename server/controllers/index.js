const { Profile, Period, MoodLog, Symptom, FlowLog, Journal } = require('../models');

// Profile Controllers
const profileController = {
  get: async (req, res) => {
    try {
      let profile = await Profile.findOne();
      if (!profile) return res.json(null);
      res.json(profile);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  upsert: async (req, res) => {
    try {
      let profile = await Profile.findOne();
      if (profile) {
        profile = await Profile.findByIdAndUpdate(profile._id, req.body, { new: true });
      } else {
        profile = await Profile.create(req.body);
      }
      res.json(profile);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

// Period Controllers
const periodController = {
  getAll: async (req, res) => {
    try {
      const periods = await Period.find().sort({ startDate: -1 });
      res.json(periods);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  create: async (req, res) => {
    try {
      const period = await Period.create(req.body);
      res.status(201).json(period);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  update: async (req, res) => {
    try {
      const period = await Period.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!period) return res.status(404).json({ error: 'Period not found' });
      res.json(period);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  delete: async (req, res) => {
    try {
      await Period.findByIdAndDelete(req.params.id);
      res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

// Mood Controllers
const moodController = {
  getAll: async (req, res) => {
    try {
      const moods = await MoodLog.find().sort({ date: -1 });
      res.json(moods);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  create: async (req, res) => {
    try {
      const mood = await MoodLog.create(req.body);
      res.status(201).json(mood);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  update: async (req, res) => {
    try {
      const mood = await MoodLog.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(mood);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  delete: async (req, res) => {
    try {
      await MoodLog.findByIdAndDelete(req.params.id);
      res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

// Symptom Controllers
const symptomController = {
  getAll: async (req, res) => {
    try {
      const symptoms = await Symptom.find().sort({ date: -1 });
      res.json(symptoms);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  create: async (req, res) => {
    try {
      const symptom = await Symptom.create(req.body);
      res.status(201).json(symptom);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  update: async (req, res) => {
    try {
      const symptom = await Symptom.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(symptom);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  delete: async (req, res) => {
    try {
      await Symptom.findByIdAndDelete(req.params.id);
      res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

// Flow Controllers
const flowController = {
  getAll: async (req, res) => {
    try {
      const flows = await FlowLog.find().sort({ date: -1 });
      res.json(flows);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  create: async (req, res) => {
    try {
      const flow = await FlowLog.create(req.body);
      res.status(201).json(flow);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  update: async (req, res) => {
    try {
      const flow = await FlowLog.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(flow);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  delete: async (req, res) => {
    try {
      await FlowLog.findByIdAndDelete(req.params.id);
      res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

// Journal Controllers
const journalController = {
  getAll: async (req, res) => {
    try {
      const { search } = req.query;
      let query = {};
      if (search) {
        query = { $or: [
          { content: { $regex: search, $options: 'i' } },
          { title: { $regex: search, $options: 'i' } }
        ]};
      }
      const journals = await Journal.find(query).sort({ date: -1 });
      res.json(journals);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  create: async (req, res) => {
    try {
      const journal = await Journal.create(req.body);
      res.status(201).json(journal);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  update: async (req, res) => {
    try {
      const journal = await Journal.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(journal);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  delete: async (req, res) => {
    try {
      await Journal.findByIdAndDelete(req.params.id);
      res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

// Analytics Controllers
const analyticsController = {
  getSummary: async (req, res) => {
    try {
      const [periods, moods, symptoms, flows] = await Promise.all([
        Period.find().sort({ startDate: 1 }),
        MoodLog.find().sort({ date: -1 }).limit(30),
        Symptom.find().sort({ date: -1 }).limit(50),
        FlowLog.find().sort({ date: -1 }).limit(30),
      ]);
      res.json({ periods, moods, symptoms, flows });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
};

module.exports = { profileController, periodController, moodController, symptomController, flowController, journalController, analyticsController };
