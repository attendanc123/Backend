const mongoose = require('mongoose');

const RecordSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  attendance_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Attendance', required: true },
  isPresent: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Record', RecordSchema);
