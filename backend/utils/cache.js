// One shared in-memory cache for the whole API process.
// stdTTL: 60 means every entry is dropped automatically after 60 seconds.
const NodeCache = require('node-cache');

module.exports = new NodeCache({ stdTTL: 60 });
