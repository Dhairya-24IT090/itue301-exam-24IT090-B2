// Parcel model: one document per booked parcel, linked to its customer and origin hub.
// The collection name is set explicitly so MongoDB uses exactly "Parcel".
const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: true },
    weightKg: { type: Number, required: true },
    serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    charge: { type: Number, required: true },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true, collection: 'Parcel' },
);

module.exports = mongoose.model('Parcel', parcelSchema);
