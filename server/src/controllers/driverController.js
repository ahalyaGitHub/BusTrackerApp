const Trip = require('../models/Trip');
const Bus = require('../models/Bus');
const { haversineDistanceKm } = require('../utils/geo');

// driver starts trip for bus
async function startTrip(req, res) {
  const driver = req.user;
  const { busId, routeId } = req.body;
  if (!busId || !routeId) return res.status(400).json({ message: 'busId and routeId required' });

  const bus = await Bus.findById(busId);
  if (!bus) return res.status(404).json({ message: 'Bus not found' });

  const trip = new Trip({
    bus: bus._id,
    driver: driver._id,
    route: routeId,
    status: 'active',
    startTime: new Date()
  });
  await trip.save();

  // broadcast via socket.io that trip started
  const io = req.app.get('io');
  if (io) io.emit('tripStarted', { tripId: trip._id, bus: bus.busNumber, routeId });

  return res.json({ trip });
}

// driver updates location
async function updateLocation(req, res) {
  const driver = req.user;
  const { tripId, lat, lng, speed } = req.body;
  if (!tripId || lat == null || lng == null) return res.status(400).json({ message: 'tripId, lat, lng required' });

  const trip = await Trip.findById(tripId);
  if (!trip) return res.status(404).json({ message: 'Trip not found' });
  if (trip.driver.toString() !== driver._id.toString()) return res.status(403).json({ message: 'Not your trip' });

  const point = { lat, lng, speed: speed || 0, timestamp: new Date() };
  // push to locations
  trip.locations.push(point);
  // keep only last 200 points to limit size
  if (trip.locations.length > 200) trip.locations = trip.locations.slice(-200);
  await trip.save();

  // broadcast location to clients via socket.io (room = routeId or busId)
  const io = req.app.get('io');
  const payload = { tripId: trip._id, bus: trip.bus, lat, lng, speed, timestamp: point.timestamp };
  if (io) io.emit('locationUpdate', payload);

  return res.json({ ok: true });
}

async function stopTrip(req, res) {
  const driver = req.user;
  const { tripId } = req.body;
  if (!tripId) return res.status(400).json({ message: 'tripId required' });
  const trip = await Trip.findById(tripId);
  if (!trip) return res.status(404).json({ message: 'Trip not found' });
  if (trip.driver.toString() !== driver._id.toString()) return res.status(403).json({ message: 'Not your trip' });
  trip.status = 'stopped';
  trip.endTime = new Date();
  await trip.save();

  const io = req.app.get('io');
  if (io) io.emit('tripStopped', { tripId: trip._id });

  return res.json({ ok: true });
}

module.exports = { startTrip, updateLocation, stopTrip };
