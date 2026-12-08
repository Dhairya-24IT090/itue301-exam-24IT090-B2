// Charge rule for SwiftParcel: ₹50 base + ₹20 per kg, multiplied by 1.5 for express, rounded to the nearest rupee.
// Example: 2 kg express = (50 + 40) * 1.5 = ₹135.
export function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const totalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;

  // Math.round keeps the charge a whole rupee amount.
  return Math.round(totalCharge);
}
