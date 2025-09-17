const Trip = require('../models/Trip');
const Route = require('../models/Route');
const { haversineDistanceKm, estimateEtaMinutes } = require('../utils/geo');

// get latest active trips near a location
async function getNearbyBuses(req, res) {
  const { lat, lng, radiusKm = 5 } = req.query;
  if (!lat || !lng) return res.status(400).json({ message: 'lat & lng required' });

  // naive: find active trips that have a last location within radius.
  const activeTrips = await Trip.find({ status: 'active' }).populate('bus route');
  const userLoc = { lat: parseFloat(lat), lng: parseFloat(lng) };

  const nearby = [];
  activeTrips.forEach(trip => {
    if (!trip.locations || trip.locations.length === 0) return;
    const last = trip.locations[trip.locations.length - 1];
    const dist = haversineDistanceKm(userLoc, { lat: last.lat, lng: last.lng });
    if (dist <= parseFloat(radiusKm)) {
      nearby.push({
        tripId: trip._id,
        bus: trip.bus,
        route: trip.route,
        lastLocation: last,
        distanceKm: dist
      });
    }
  });

  return res.json({ nearby });
}

// ETA for a given bus to a stop (simple distance/avgSpeed)
async function getEta(req, res) {
  const { tripId, stopLat, stopLng } = req.query;
  if (!tripId || !stopLat || !stopLng) return res.status(400).json({ message: 'tripId & stop coordinates required' });

  const trip = await Trip.findById(tripId).populate('bus route');
  if (!trip) return res.status(404).json({ message: 'Trip not found' });
  if (!trip.locations || !trip.locations.length) return res.status(404).json({ message: 'No location for this trip yet' });

  const last = trip.locations[trip.locations.length - 1];
  const dist = haversineDistanceKm({ lat: last.lat, lng: last.lng }, { lat: parseFloat(stopLat), lng: parseFloat(stopLng) });
  const avgSpeed = parseFloat(process.env.DEFAULT_AVG_SPEED_KMPH) || 20;
  const etaMin = estimateEtaMinutes(dist, avgSpeed);

  return res.json({ distanceKm: dist, etaMinutes: etaMin, lastLocation: last });
}

module.exports = { getNearbyBuses, getEta };
