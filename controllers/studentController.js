const Record = require('../models/Record');

// Student: view own stats (count present/absent)
const getStats = async (req, res) => {
  try {
    const studentId = req.user.id;
    const presentCount = await Record.countDocuments({ student_id: studentId, isPresent: true });
    const absentCount = await Record.countDocuments({ student_id: studentId, isPresent: false });
    res.json({ present: presentCount, absent: absentCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats };
