// Parcel model: one document per booked parcel, linked to its customer and origin hub.
// The collection name is set explicitly so MongoDB uses exactly "Parcel".
const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: true },
    // min/max add schema-level validation on top of the middleware body check.
    weightKg: {
      type: Number,
      required: true,
      min: [0.1, 'weightKg must be at least 0.1'],
      max: [30, 'weightKg must be at most 30'],
    },
    serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    charge: { type: Number, required: true, min: [0, 'charge cannot be negative'] },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true, collection: 'Parcel' },
);

// Compound index for the query GET /parcels/my runs: filter by customer, newest first.
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
