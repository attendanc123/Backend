const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const permit = require('../middleware/roles');
const student = require('../controllers/studentController');

router.use(auth, permit('Student'));

router.get('/stats', student.getStats);

module.exports = router;
