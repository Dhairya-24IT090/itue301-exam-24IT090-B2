// Reusable presentational card that displays one parcel.
// It only receives data and an onCancel callback; it never calls the API itself.

// Colour-map object: one badge colour per parcel status, looked up by status.
const STATUS_COLORS = {
  booked: '#2563eb', // blue
  'in-transit': '#ea580c', // orange
  'out-for-delivery': '#7c3aed', // purple
  delivered: '#16a34a', // green
  cancelled: '#6b7280', // grey
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  // Only a parcel that is still "booked" can be cancelled.
  const canCancel = status === 'booked';

  return (
    <article className="parcel-card">
      <header className="parcel-card__header">
        <h3>{trackingId}</h3>
        {/* Status pill: background colour comes from the colour-map above. */}
        <span className="status-pill" style={{ backgroundColor: STATUS_COLORS[status] }}>
          {status}
        </span>
      </header>

      <dl className="parcel-card__details">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>
            {serviceType}
            {/* The EXPRESS tag appears only for express parcels. */}
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          </dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {/* Cancel button is rendered only for cancellable parcels and reports the trackingId upward. */}
      {canCancel && (
        <button type="button" className="btn btn--danger" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
