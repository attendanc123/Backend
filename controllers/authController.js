const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

const login = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    let user = null;
    if (role === 'Admin') {
      if (!email) return res.status(400).json({ message: 'Email required for admin' });
      user = await Admin.findOne({ email });
    } else if (role === 'Teacher') {
      user = await Teacher.findOne({ username });
    } else if (role === 'Student') {
      user = await Student.findOne({ username });
    } else {
      return res.status(400).json({ message: 'Invalid role' });
    }

    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const payload = { id: user._id, role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    // Include identifying info in login response: Admins return email, Teachers/Students return username
    if (role === 'Admin') return res.json({ token, role, email: user.email });
    return res.json({ token, role, username: user.username });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { login };
