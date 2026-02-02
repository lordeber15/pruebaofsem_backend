const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const auth = require('../middleware/auth');

router.get('/', auth, roleController.getRoles);
router.post('/', auth, roleController.createRole); // Already checks admin inside controller, but good practice to check auth

module.exports = router;
