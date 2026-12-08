// Hub model: a courier hub that parcels can start from.
// The collection name is set explicitly so MongoDB uses exactly "Hub".
const mongoose = require('mongoose');

const hubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true },
    isOperational: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'Hub' },
);

module.exports = mongoose.model('Hub', hubSchema);
