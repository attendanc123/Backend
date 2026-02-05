const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');

// body: { role: 'Admin'|'Teacher'|'Student', email?, username?, password }
router.post('/login', login);

module.exports = router;
