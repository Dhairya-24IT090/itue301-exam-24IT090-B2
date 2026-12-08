// Parcel controllers: booking, listing the customer's parcels, cancelling and status updates.
const Parcel = require('../models/Parcel');
const { calculateCharge, generateTrackingId } = require('../utils/parcel');

const ALLOWED_STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

// POST /api/v1/parcels - books a parcel for the logged-in customer.
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // The charge is always recomputed on the server and any client-sent charge or status is ignored.
    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge: calculateCharge(weightKg, serviceType),
      status: 'booked',
    });

    return res.status(201).json({ success: true, data: parcel });
  } catch (error) {
    return next(error);
  }
}

// GET /api/v1/parcels/my - only the parcels that belong to the logged-in customer.
async function myParcels(req, res, next) {
  try {
    // Filtering by the id from the verified token is what keeps customers' data separate.
    const parcels = await Parcel.find({ customerId: req.user.id });
    return res.status(200).json({ success: true, data: parcels });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/v1/parcels/:id/cancel - the owner cancels their own parcel.
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    // Ownership check: cancelling someone else's parcel is forbidden, not just hidden.
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/v1/parcels/:id/status - an agent moves a parcel to another status.
async function updateStatus(req, res, next) {
  try {
    const { status } = req.body || {};

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    return next(error);
  }
}

module.exports = { bookParcel, myParcels, cancelParcel, updateStatus };
