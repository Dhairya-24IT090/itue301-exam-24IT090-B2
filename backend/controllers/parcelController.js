// Parcel controllers: booking, listing the customer's parcels, cancelling and status updates.
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge, generateTrackingId } = require('../utils/parcel');

// Delivery flow in order. "cancelled" is deliberately not in it, so a cancelled parcel cannot move anywhere.
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels - books a parcel for the logged-in customer.
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // A parcel can only start from an existing hub that is currently operational.
    const originHub = await Hub.findById(originHubId);
    if (!originHub) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist' });
    }

    if (!originHub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub is not operational' });
    }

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

    // Notify the customer through the event bus. The 201 below does not wait for that work.
    try {
      // The token only carries id and role, so the email is looked up here.
      const customer = await Customer.findById(req.user.id).select('email');
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        customerEmail: customer?.email || 'unknown',
      });
    } catch (error) {
      // A notification problem must never turn an already saved booking into an error response.
      console.error('Notification could not be started:', error.message);
    }

    return res.status(201).json({ success: true, data: parcel });
  } catch (error) {
    return next(error);
  }
}

// GET /api/v1/parcels/my - the logged-in customer's parcels, newest first.
async function myParcels(req, res, next) {
  try {
    // Filtering by the id from the verified token is what keeps customers' data separate.
    // sort({ createdAt: -1 }) puts the newest parcel first; populate turns originHubId into name + city.
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ success: true, data: parcels });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/v1/parcels/:id/cancel - the owner cancels their own parcel while it is still booked.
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

    // Once a parcel has left the hub it can no longer be cancelled.
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/v1/parcels/:id/status - an agent moves a parcel one step forward in the flow.
async function updateStatus(req, res, next) {
  try {
    const { status } = req.body || {};

    if (!FLOW.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${FLOW.join(', ')}`,
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    // Only current + 1 is allowed. indexOf returns -1 for "cancelled", which also fails this check.
    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(status);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Invalid status change' });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    return next(error);
  }
}

module.exports = { bookParcel, myParcels, cancelParcel, updateStatus };
