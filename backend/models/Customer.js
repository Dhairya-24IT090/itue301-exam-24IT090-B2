// Customer model: one document per person who can book parcels or work as an agent/admin.
// The collection name is set explicitly so MongoDB uses exactly "Customer".
const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    // select:false keeps the hash out of every query result unless it is asked for explicitly.
    password: { type: String, required: true, select: false },
    phone: { type: String },
    role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
  },
  { timestamps: true, collection: 'Customer' },
);

module.exports = mongoose.model('Customer', customerSchema);
