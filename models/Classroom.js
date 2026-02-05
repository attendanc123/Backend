const mongoose = require('mongoose');

function generateClassId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
  return id;
}

const ClassroomSchema = new mongoose.Schema({
  classname: { type: String, required: true },
  class_id: { type: String, required: true, unique: true, default: generateClassId },
  hallname: { type: String },
  environment: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Classroom', ClassroomSchema);
