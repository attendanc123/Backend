const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  class_id: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
