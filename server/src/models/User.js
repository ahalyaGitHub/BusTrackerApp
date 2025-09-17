const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String },
  phone: { type: String, required: true, unique: true }, // prefer OTP
  email: { type: String, unique: true, sparse: true },
  password: { type: String }, // hashed (drivers/admins/if not OTP),
  driverId: { type: String, unique: true, sparse: true }, // for drivers
  role: { type: String, enum: ['passenger','driver','admin'], default: 'passenger' },
  assignedBus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus' }, // for driver daily assign
  verified: { type: Boolean, default: false }, // OTP verified
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
