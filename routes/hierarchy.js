const express = require('express');
const router = express.Router();
const hController = require('../controllers/hierarchyController');
const auth = require('../middleware/auth');

// Actions
router.get('/actions', auth, hController.getActions);
router.post('/actions', auth, hController.createAction);
router.put('/actions/:id', auth, hController.updateAction);
router.delete('/actions/:id', auth, hController.deleteAction);

// Activities
router.get('/activities', auth, hController.getActivities);
router.post('/activities', auth, hController.createActivity);

// Subactivities
router.get('/subactivities', auth, hController.getSubactivities);
router.post('/subactivities', auth, hController.createSubactivity);

module.exports = router;
