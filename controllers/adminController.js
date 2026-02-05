const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Record = require('../models/Record');
const Classroom = require('../models/Classroom');




// Admin: full CRUD for Teachers, Students, Attendance

// Admin: create teacher
const createTeacher = async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const teacher = await Teacher.create({ username, password: hashed });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// NOTE: removed immediate seeding call. Use the `scripts/seedAdmin.js` to create an initial admin.

// Admin: create admin
const createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'name, email and password are required' });
    const existing = await Admin.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Admin with that email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const admin = await Admin.create({ name, email, password: hashed });
    res.status(201).json({ id: admin._id, name: admin.name, email: admin.email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const listTeachers = async (req, res) => {
  const teachers = await Teacher.find();
  res.json(teachers);
};

const deleteTeacher = async (req, res) => {
  try {
    await Teacher.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateTeacher = async (req, res) => {
  try {
    const { username, password } = req.body;
    const update = {};
    if (username) update.username = username;
    if (password) update.password = await bcrypt.hash(password, 10);
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Students CRUD
const createStudent = async (req, res) => {
  try {
    const { username, password, class_id } = req.body;
      if (!class_id) return res.status(400).json({ message: 'class_id (classname) is required' });
      // Treat provided `class_id` value as the classroom's `classname` and validate existence
      const classroom = await Classroom.findOne({ classname: class_id });
    if (!classroom) return res.status(404).json({ message: 'class id not found' });
    const hashed = await bcrypt.hash(password, 10);
    const student = await Student.create({ username, password: hashed, class_id });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const listStudents = async (req, res) => {
  const students = await Student.find();
  res.json(students);
};

const deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { username, password, class_id } = req.body;
    const update = {};
    if (typeof class_id !== 'undefined') {
      // Treat provided `class_id` as the classroom's `classname` and verify it exists before updating
      const classroom = await Classroom.findOne({ classname: class_id });
      if (!classroom) return res.status(404).json({ message: 'Classroom not found' });
      update.class_id = class_id;
    }
    if (username) update.username = username;
    if (password) update.password = await bcrypt.hash(password, 10);
    const student = await Student.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Attendance CRUD
const createAttendance = async (req, res) => {
  try {
    const { class_id, teacher_username, startTime, endTime } = req.body;

    if (!class_id) return res.status(400).json({ message: 'class_id (classname) is required' });
    if (!startTime) return res.status(400).json({ message: 'startTime is required' });
    if (!endTime) return res.status(400).json({ message: 'endTime is required' });

    // Validate classroom exists (class_id is treated as Classroom.classname)
    const classroom = await Classroom.findOne({ classname: class_id });
    if (!classroom) return res.status(404).json({ message: 'Classroom not found' });

    // Resolve teacher: require `teacher_username` (do not accept teacher_id)
    if (!teacher_username) return res.status(400).json({ message: 'teacher_username is required' });
    const teacher = await Teacher.findOne({ username: teacher_username });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    const attendance = await Attendance.create({ class_id, teacher_username: teacher.username, startTime, endTime });

    // Create default Record rows for students in that class with isPresent=false
    const students = await Student.find({ class_id });
    const records = students.map(s => ({ student_id: s._id, attendance_id: attendance._id, isPresent: false }));
    if (records.length) await Record.insertMany(records);

    res.json({ attendance, createdRecords: records.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const listAttendances = async (req, res) => {
  const a = await Attendance.find();
  res.json(a);
};

const deleteAttendance = async (req, res) => {
  try {
    await Attendance.findByIdAndDelete(req.params.id);
    // Optionally, also remove records
    await Record.deleteMany({ attendance_id: req.params.id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Classrooms CRUD (admin only)
const createClassroom = async (req, res) => {
  try {
    const { classname, hallname, environment } = req.body;
    if (!classname) return res.status(400).json({ message: 'classname is required' });
    const room = await Classroom.create({ classname, hallname, environment });
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const listClassrooms = async (req, res) => {
  try {
    const rooms = await Classroom.find();
    const roomsWithCounts = await Promise.all(rooms.map(async (room) => {
      // Count students by the classroom's `classname` (students store classname in `class_id`)
      const total = await Student.countDocuments({ class_id: room.classname });
      return Object.assign({}, room.toObject(), { totalStudents: total });
    }));
    res.json(roomsWithCounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateClassroom = async (req, res) => {
  try {
    const { classname, hallname, environment } = req.body;
    const update = {};
    if (typeof classname !== 'undefined') update.classname = classname;
    if (typeof hallname !== 'undefined') update.hallname = hallname;
    if (typeof environment !== 'undefined') update.environment = environment;
    const room = await Classroom.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!room) return res.status(404).json({ message: 'Classroom not found' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteClassroom = async (req, res) => {
  try {
    await Classroom.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createAdmin,
  updateTeacher, updateStudent,
  createTeacher, listTeachers, deleteTeacher,
  createStudent, listStudents, deleteStudent,
  createClassroom, listClassrooms, updateClassroom, deleteClassroom,
  createAttendance, listAttendances, deleteAttendance,
};
