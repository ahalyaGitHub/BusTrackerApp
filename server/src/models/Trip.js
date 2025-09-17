const mongoose = require('mongoose');

const locSchema = new mongoose.Schema({
  lat: Number,
  lng: Number,
  speed: Number,
  timestamp: { type: Date, default: Date.now }
});

const tripSchema = new mongoose.Schema({
  bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus' },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
  status: { type: String, enum: ['pending','active','stopped'], default: 'pending' },
  startTime: Date,
  endTime: Date,
  locations: [locSchema], // a list of recent GPS points
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trip', tripSchema);
