const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middlewares/auth');
const { startTrip, updateLocation, stopTrip } = require('../controllers/driverController');

router.post('/start', authMiddleware, requireRole('driver'), startTrip); // body: { busId, routeId }
router.post('/update-location', authMiddleware, requireRole('driver'), updateLocation); // body: { tripId, lat, lng, speed }
router.post('/stop', authMiddleware, requireRole('driver'), stopTrip);

module.exports = router;
