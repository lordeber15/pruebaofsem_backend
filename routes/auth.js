const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

const upload = require('../middleware/upload');

router.post('/login', authController.login);
router.get('/me', auth, authController.getMe);
router.get('/users', auth, authController.getUsers);
router.post('/users', auth, authController.createUser);
router.put('/profile', [auth, upload.single('profile_picture')], authController.updateProfile);
router.post('/admin/reset-password', auth, authController.adminResetPassword);
router.post('/change-initial-password', auth, authController.changeInitialPassword);

module.exports = router;
