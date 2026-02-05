const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const permit = require('../middleware/roles');
const teacher = require('../controllers/teacherController');

//router.use(auth, permit('Teacher'));

router.get('/attendances', teacher.getAttendances);
router.get('/attendances/:attendanceId/records', teacher.getRecords);
router.put('/records/:id', teacher.updateRecord);

module.exports = router;
