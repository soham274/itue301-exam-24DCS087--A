const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="meta-label">Tracking ID</span>
          <strong className="tracking-id">{trackingId}</strong>
        </div>

        <div className="badge-group">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-badge"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-row">
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div className="parcel-row">
          <span className="meta-label">Weight</span>
          <span className="meta-value">{weightKg} kg</span>
        </div>
        <div className="parcel-row">
          <span className="meta-label">Service</span>
          <span className="meta-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-row">
          <span className="meta-label">Charge</span>
          <span className="meta-value price">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Shipment
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
