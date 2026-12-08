// Hub model: a courier hub that parcels can start from.
// The collection name is set explicitly so MongoDB uses exactly "Hub".
const mongoose = require('mongoose');

const hubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    // Schema-level validation: Indian pincodes are exactly six digits.
    pincode: { type: String, required: true, match: [/^\d{6}$/, 'pincode must be exactly 6 digits'] },
    isOperational: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'Hub' },
);

module.exports = mongoose.model('Hub', hubSchema);
