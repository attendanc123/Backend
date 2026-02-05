const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  class_id: { type: String, required: true },

  teacher_username: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
