// Shared business helpers for parcels.

// Charge rule: ₹50 base + ₹20 per kg, multiplied by 1.5 for express, rounded to the nearest rupee.
// Example: 2 kg express = (50 + 40) * 1.5 = ₹135.
function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
}

// Tracking id format: "SP" + current timestamp + 4 random digits (e.g. SP17652000000001234).
function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

module.exports = { calculateCharge, generateTrackingId };
