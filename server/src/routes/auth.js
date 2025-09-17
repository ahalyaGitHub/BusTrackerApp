const express = require('express');
const router = express.Router();
const { verifyOtpAndRegister, loginWithPassword } = require('../controllers/authController');

module.exports = router;
