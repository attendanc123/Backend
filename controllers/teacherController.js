const Attendance = require('../models/Attendance');
const Record = require('../models/Record');
const Teacher = require('../models/Teacher');

// Teacher: read attendance
const getAttendances = async (req, res) => {
  try {
    const username = req.query.username;
    if (!username) return res.status(400).json({ message: 'username query parameter is required' });

    const teacher = await Teacher.findOne({ username });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    // Ensure the requesting user is the same teacher
   // if (req.user.id !== teacher._id.toString()) return res.status(403).json({ message: 'Forbidden' });

    const attendances = await Attendance.find({ teacher_username: teacher.username });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Teacher: read records for an attendance
const getRecords = async (req, res) => {
  try {
    const records = await Record.find({ attendance_id: req.params.attendanceId }).populate('student_id', 'username class_id');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Teacher: update a student's record (mark present)
const updateRecord = async (req, res) => {
  try {
    const { id } = req.params; // record id
    const { isPresent } = req.body;
    const record = await Record.findByIdAndUpdate(id, { isPresent, timestamp: Date.now() }, { new: true });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAttendances, getRecords, updateRecord };
