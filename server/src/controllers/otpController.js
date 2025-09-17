import twilio from "twilio";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// In-memory store (use DB for production)
const otpStore = new Map();

// Helper: generate 6-digit OTP
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Request OTP
export async function requestOtp(req, res) {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ success: false, message: "Phone number required" });
  }

  const otp = generateOtp();
  otpStore.set(phone, otp);

  try {
    // Send SMS via Twilio
    await client.messages.create({
      body: `Your OTP code is ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER, // Twilio trial number
      to: phone
    });

    console.log(`OTP for ${phone}: ${otp}`); // debug log
    res.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// Verify OTP
export async function verifyOtp(req, res) {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ success: false, message: "Phone & OTP required" });
  }

  const storedOtp = otpStore.get(phone);

  if (storedOtp && storedOtp === otp) {
    otpStore.delete(phone); // remove OTP after success

    try {
      // Upsert user (create if not exists, update if exists)
      let user = await User.findOneAndUpdate(
        { phone }, // search by phone
        { verified: true, role: "passenger" }, // update fields
        { new: true, upsert: true } // create if not found
      );

      return res.json({
        success: true,
        message: "OTP verified successfully",
        user,
      });
    } catch (err) {
      console.error("Error saving user:", err);
      return res.status(500).json({ success: false, message: "Database error" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
  }
}
