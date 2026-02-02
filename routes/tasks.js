const express = require('express');
const router = express.Router();
const tController = require('../controllers/taskController');
const auth = require('../middleware/auth');

router.get('/', auth, tController.getTasks);
router.post('/', auth, tController.createTask);
router.put('/:id', auth, tController.updateTask);
router.delete('/:id', auth, tController.deleteTask);

module.exports = router;
