// Application event bus for parcel events.
// A single instance is exported so publishers and listeners use the same emitter.
const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

module.exports = new ParcelEvents();
