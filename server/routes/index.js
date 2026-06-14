const express = require('express');
const router = express.Router();
const {
  profileController, periodController, moodController,
  symptomController, flowController, journalController, analyticsController
} = require('../controllers');

// Profile
router.get('/profile', profileController.get);
router.post('/profile', profileController.upsert);
router.put('/profile', profileController.upsert);

// Periods
router.get('/periods', periodController.getAll);
router.post('/periods', periodController.create);
router.put('/periods/:id', periodController.update);
router.delete('/periods/:id', periodController.delete);

// Moods
router.get('/moods', moodController.getAll);
router.post('/moods', moodController.create);
router.put('/moods/:id', moodController.update);
router.delete('/moods/:id', moodController.delete);

// Symptoms
router.get('/symptoms', symptomController.getAll);
router.post('/symptoms', symptomController.create);
router.put('/symptoms/:id', symptomController.update);
router.delete('/symptoms/:id', symptomController.delete);

// Flow
router.get('/flow', flowController.getAll);
router.post('/flow', flowController.create);
router.put('/flow/:id', flowController.update);
router.delete('/flow/:id', flowController.delete);

// Journal
router.get('/journals', journalController.getAll);
router.post('/journals', journalController.create);
router.put('/journals/:id', journalController.update);
router.delete('/journals/:id', journalController.delete);

// Analytics
router.get('/analytics', analyticsController.getSummary);

module.exports = router;
