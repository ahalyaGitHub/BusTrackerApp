// admin.js (routes)
const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');


// Dev-only: create first admin (or seed admin instead)
router.post('/create-admin', admin.createAdmin);

// Driver management
router.post('/drivers', admin.createDriver);            // create driver
router.get('/drivers', admin.listDrivers);              // list drivers
router.put('/drivers/:driverId', admin.updateDriver);   // update driver (password, name, phone, etc)
router.delete('/drivers/:driverId', admin.deleteDriver);// delete driver

// Bus management
router.post('/buses', admin.createBus);                 // create bus
router.get('/buses', admin.listBuses);                  // list buses
router.put('/buses/:busId', admin.updateBus);           // update bus
router.delete('/buses/:busId', admin.deleteBus);        // delete bus

// Route management
router.post('/routes', admin.createRoute);              // create route
router.get('/routes', admin.listRoutes);                // list routes

// Assign bus to driver
router.post('/assign-bus', admin.assignBusToDriver);   // body: { driverId, busId }

// Trips / monitoring
router.get('/trips', admin.listTrips);                  // ?status=active
router.get('/trips/:tripId', admin.getTripDetails);
router.post('/trips/force-stop', admin.forceStopTrip);  // body: { tripId }

module.exports = router;
