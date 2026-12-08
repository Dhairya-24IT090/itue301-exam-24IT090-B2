// Hub controllers: list hubs (public, cached for 60 seconds) and toggle a hub's operational state (agent only).
const Hub = require('../models/Hub');
const cache = require('../utils/cache');

// One cache key for the whole hub list, so invalidation is a single cache.del().
const HUB_CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs - public list of all hubs.
async function getHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(HUB_CACHE_KEY);

    // A cache hit skips MongoDB completely; the body is identical to the miss response.
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cachedHubs });
    }

    const hubs = await Hub.find();

    // Plain objects are cached so the stored copy is exactly what JSON serialises.
    const plainHubs = hubs.map((hub) => hub.toObject());
    cache.set(HUB_CACHE_KEY, plainHubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, data: plainHubs });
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

    // The cached list is now stale, so it is dropped and the next GET reads MongoDB again.
    cache.del(HUB_CACHE_KEY);

    return res.status(200).json({ success: true, data: hub });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getHubs, updateHub };
