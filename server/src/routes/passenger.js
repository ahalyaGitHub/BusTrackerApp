const express = require('express');
const router = express.Router();
const { getNearbyBuses, getEta } = require('../controllers/passengerController');

router.get('/nearby', getNearbyBuses); // query: lat, lng, radiusKm
router.get('/eta', getEta); // query: tripId, stopLat, stopLng

module.exports = router;
