// For PoC: store OTP in memory (NOT for production)
const otpStore = new Map(); // phone -> {otp, expires}

function generateOtp(phone) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = Date.now() + 5 * 60 * 1000;
  otpStore.set(phone, { otp, expires });
  return otp;
}
function verifyOtp(phone, otp) {
  const rec = otpStore.get(phone);
  if (!rec) return false;
  if (Date.now() > rec.expires) {
    otpStore.delete(phone);
    return false;
  }
  const ok = rec.otp === otp;
  if (ok) otpStore.delete(phone);
  return ok;
}

module.exports = { generateOtp, verifyOtp };
