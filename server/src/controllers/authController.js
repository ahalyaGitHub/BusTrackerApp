const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyOtp } = require('../utils/otpMock');
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// 2) Verify OTP & register or login
async function verifyOtpAndRegister(req, res) {
  const { phone, otp, name } = req.body;
  if (!phone || !otp) return res.status(400).json({ message: 'Phone & OTP required' });
  const ok = verifyOtp(phone, otp);
  if (!ok) return res.status(400).json({ message: 'Invalid OTP' });

  let user = await User.findOne({ phone });
  if (!user) {
    user = new User({ phone, name, role: 'passenger', verified: true });
    await user.save();
  } else {
    user.verified = true;
    await user.save();
  }
  // generate jwt
  const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  return res.json({ token, user });
}

// 3) login for driver/admin using password
async function loginWithPassword(req, res) {
  const { phone, password } = req.body;
  const user = await User.findOne({ phone });
  if (!user) return res.status(400).json({ message: 'No user' });
  if (!user.password) return res.status(400).json({ message: 'No password set' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  return res.json({ token, user });
}

module.exports = { verifyOtpAndRegister, loginWithPassword };
