const mongoose = require('mongoose');
const AutoIncrementFactory = require('mongoose-sequence');

const AdminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });

// Apply auto-increment plugin to add `id` field
const AutoIncrement = AutoIncrementFactory(mongoose);
//AdminSchema.plugin(AutoIncrement, { inc_field: 'id' });

module.exports = mongoose.model('Admin', AdminSchema);
