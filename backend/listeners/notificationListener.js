// Handles the "parcel-booked" event by simulating an SMS notification that takes 2 seconds.
// Required once in server.js. Errors are caught here, so a failed notification can never crash the API.
const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async (parcel) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} ${parcel.trackingId} to ${parcel.destinationCity} for ${parcel.customerEmail}`,
    );

    // Simulated SMS gateway delay. The HTTP response does not wait for this.
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(`[NOTIFY] done ${new Date().toISOString()} ${parcel.trackingId}`);
  } catch (error) {
    console.error('[NOTIFY] failed:', error.message);
  }
});
