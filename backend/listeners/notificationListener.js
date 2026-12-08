const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

function registerNotificationListener() {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on('error', (err) => {
    console.error('[NOTIFY] event emitter error:', err.message);
  });

  parcelEvents.on('parcel-booked', (payload) => {
    try {
      const { trackingId, destinationCity, email } = payload || {};
      console.log(
        `[NOTIFY] start [${new Date().toISOString()}] trackingId=${trackingId} destination=${destinationCity} email=${email}`
      );

      setTimeout(() => {
        try {
          if (!trackingId) {
            throw new Error('Missing trackingId in notification payload');
          }
          console.log(
            `[NOTIFY] done [${new Date().toISOString()}] SMS sent for ${trackingId} to ${email || 'customer'}`
          );
        } catch (innerErr) {
          console.error('[NOTIFY] async error:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[NOTIFY] listener error:', err.message);
    }
  });
}

module.exports = registerNotificationListener;
