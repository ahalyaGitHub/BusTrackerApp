const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  busNumber: { type: String, required: true }, // e.g., "10B"
  vehicleId: { type: String, unique: true }, // unique id
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
  capacity: { type: Number },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bus', busSchema);
