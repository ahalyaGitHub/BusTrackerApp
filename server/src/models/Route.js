const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: String,
  location: { lat: Number, lng: Number },
  order: Number
});

const routeSchema = new mongoose.Schema({
  name: String,
  stops: [stopSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Route', routeSchema);
