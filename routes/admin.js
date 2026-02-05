const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const permit = require('../middleware/roles');
const admin = require('../controllers/adminController');

// Allow creating the first admin without authentication (used for initial setup).
// Place this route before the auth/permit middleware so a fresh deployment can create an admin.
router.post('/', admin.createAdmin);

//router.use(auth, permit('Admin'));

// Teachers
router.post('/teachers', admin.createTeacher);
router.put('/teachers/:id', admin.updateTeacher);
router.get('/teachers', admin.listTeachers);
router.delete('/teachers/:id', admin.deleteTeacher);

// Students
router.post('/students', admin.createStudent);
router.put('/students/:id', admin.updateStudent);
router.get('/students', admin.listStudents);
router.delete('/students/:id', admin.deleteStudent);

// Attendance
router.post('/attendances', admin.createAttendance);
router.get('/attendances', admin.listAttendances);
router.delete('/attendances/:id', admin.deleteAttendance);

// Classrooms
router.post('/classes', admin.createClassroom);
router.get('/classes', admin.listClassrooms);
router.put('/classes/:id', admin.updateClassroom);
router.delete('/classes/:id', admin.deleteClassroom);

// test


module.exports = router;
