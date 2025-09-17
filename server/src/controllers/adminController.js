// adminController.js
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Trip = require('../models/Trip');

/**
 * NOTE: createAdmin endpoint is convenient for dev only.
 * In production, create the first admin via a secure seed script.
 */

async function createAdmin(req, res) {
  try {
    const { name, phone, email, password } = req.body;
    if (!phone || !password) return res.status(400).json({ message: 'phone & password required' });

    const exists = await User.findOne({ phone });
    if (exists) return res.status(400).json({ message: 'User with this phone already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const admin = new User({ name, phone, email, password: hashed, role: 'admin', verified: true });
    await admin.save();

    return res.status(201).json({ admin });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function createDriver(req, res) {
  try {
    const { driverId, name, phone, email, password } = req.body;
    if (!phone) return res.status(400).json({ message: 'phone required' });

    if (await User.findOne({ phone })) return res.status(400).json({ message: 'Phone already used' });

    let hashed = undefined;
    if (password) hashed = await bcrypt.hash(password, 10);

    const driver = new User({
      driverId,
      name,
      phone,
      email,
      password: hashed,
      role: 'driver',
      verified: !!password // if admin sets password, consider verified
    });
    await driver.save();
    return res.status(201).json({ driver });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function updateDriver(req, res) {
  try {
    const { driverId } = req.params;
    const updates = req.body;
    // don't allow role change here
    delete updates.role;
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const driver = await User.findByIdAndUpdate(driverId, updates, { new: true }).populate('assignedBus');
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    return res.json({ driver });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function listDrivers(req, res) {
  try {
    const drivers = await User.find({ role: 'driver' }).populate('assignedBus').lean();
    return res.json({ drivers });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function deleteDriver(req, res) {
  try {
    const { driverId } = req.params;
    const driver = await User.findById(driverId);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    if (driver.role !== 'driver') return res.status(400).json({ message: 'Not a driver' });

    await driver.remove();
    return res.json({ message: 'Driver deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

/* ----------------- Bus and Route management ----------------- */

async function createBus(req, res) {
  try {
    const { busNumber, vehicleId, routeId, capacity } = req.body;
    if (!busNumber) return res.status(400).json({ message: 'busNumber required' });

    // allow duplicate busNumber (multiple buses can share same number), but vehicleId should be unique if provided
    if (vehicleId) {
      const existing = await Bus.findOne({ vehicleId });
      if (existing) return res.status(400).json({ message: 'vehicleId already used' });
    }

    const bus = new Bus({ busNumber, vehicleId, route: routeId || null, capacity: capacity || 0 });
    await bus.save();
    return res.status(201).json({ bus });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function updateBus(req, res) {
  try {
    const { busId } = req.params;
    const updates = req.body;
    const bus = await Bus.findByIdAndUpdate(busId, updates, { new: true }).populate('route');
    if (!bus) return res.status(404).json({ message: 'Bus not found' });
    return res.json({ bus });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function listBuses(req, res) {
  try {
    const buses = await Bus.find().populate('route').lean();
    return res.json({ buses });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function deleteBus(req, res) {
  try {
    const { busId } = req.params;
    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: 'Bus not found' });
    await bus.remove();
    return res.json({ message: 'Bus deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function createRoute(req, res) {
  try {
    // Expect body: { name: 'Route 1', stops: [{ name, location: { lat, lng }, order }, ...] }
    const { name, stops } = req.body;
    if (!name || !Array.isArray(stops)) return res.status(400).json({ message: 'name and stops[] required' });

    const route = new Route({ name, stops });
    await route.save();
    return res.status(201).json({ route });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function listRoutes(req, res) {
  try {
    const routes = await Route.find().lean();
    return res.json({ routes });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

/* ----------------- Assignments & admin controls ----------------- */

async function assignBusToDriver(req, res) {
  try {
    const { driverId, busId } = req.body;
    if (!driverId || !busId) return res.status(400).json({ message: 'driverId & busId required' });

    const driver = await User.findById(driverId);
    const bus = await Bus.findById(busId);
    if (!driver || driver.role !== 'driver') return res.status(404).json({ message: 'Driver not found or not a driver' });
    if (!bus) return res.status(404).json({ message: 'Bus not found' });

    driver.assignedBus = bus._id;
    await driver.save();

    return res.json({ message: 'Assigned', driver });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

/* ----------------- Trips & monitoring ----------------- */

async function listTrips(req, res) {
  try {
    // optional query params: status=active|stopped|pending
    const q = {};
    if (req.query.status) q.status = req.query.status;
    const trips = await Trip.find(q).populate('bus driver route').sort({ startTime: -1 }).lean();
    return res.json({ trips });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getTripDetails(req, res) {
  try {
    const { tripId } = req.params;
    const trip = await Trip.findById(tripId).populate('bus driver route');
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    return res.json({ trip });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function forceStopTrip(req, res) {
  try {
    const { tripId } = req.body;
    if (!tripId) return res.status(400).json({ message: 'tripId required' });

    const trip = await Trip.findById(tripId);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    trip.status = 'stopped';
    trip.endTime = new Date();
    await trip.save();

    // broadcast via socket if available
    const io = req.app.get('io');
    if (io) io.emit('tripStopped', { tripId: trip._id });

    return res.json({ message: 'Trip stopped', trip });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  createAdmin,
  createDriver,
  updateDriver,
  listDrivers,
  deleteDriver,
  createBus,
  updateBus,
  listBuses,
  deleteBus,
  createRoute,
  listRoutes,
  assignBusToDriver,
  listTrips,
  getTripDetails,
  forceStopTrip
};
