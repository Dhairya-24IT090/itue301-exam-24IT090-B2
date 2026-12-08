// Hub controllers: list hubs (public) and toggle a hub's operational state (agent only).
const Hub = require('../models/Hub');

// GET /api/v1/hubs - public list of all hubs. Caching is added in Task 5.
async function getHubs(req, res, next) {
  try {
    const hubs = await Hub.find();
    return res.status(200).json({ success: true, data: hubs });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/v1/hubs/:id - an agent switches a hub between operational and not operational.
async function updateHub(req, res, next) {
  try {
    const { isOperational } = req.body || {};

    // The body must contain a real boolean, not a string like "true".
    if (typeof isOperational !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isOperational must be true or false' });
    }

    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }

    hub.isOperational = isOperational;
    await hub.save();

    return res.status(200).json({ success: true, data: hub });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getHubs, updateHub };
