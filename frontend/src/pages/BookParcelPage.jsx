import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Derived estimated charge calculated directly during rendering (not stored in useState)
  const numericWeight = Number(weightKg);
  const validWeight = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 0;
  const estimate = Math.round(
    (50 + 20 * validWeight) * (serviceType === 'express' ? 1.5 : 1)
  );

  const selectedHub = hubs.find((h) => h._id === originHubId);

  useEffect(() => {
    async function loadHubs() {
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`);
        const result = await response.json();
        if (response.ok && Array.isArray(result.data)) {
          setHubs(result.data);
          const firstOperational = result.data.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (result.data.length > 0) {
            setOriginHubId(result.data[0]._id);
          }
        }
      } catch {
        setError('Unable to load dispatch hubs.');
      }
    }

    loadHubs();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || 'Failed to book parcel.');
        return;
      }

      setBookedTrackingId(result.data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Network error while booking parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">New Shipment</span>
          <h1>Book a Parcel</h1>
        </div>
      </div>

      <div className="split-layout">
        <div className="card">
          {error && <p className="error-msg">{error}</p>}
          {bookedTrackingId && (
            <div className="success-msg">
              Parcel booked successfully. Tracking ID:{' '}
              <strong>{bookedTrackingId}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="originHubId">Origin Dispatch Hub</label>
              <select
                id="originHubId"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
              >
                <option value="">-- Select Origin Hub --</option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.isOperational ? 'Operational' : 'Not Operational'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
                placeholder="e.g. Mumbai"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg) [0.1 - 30]</label>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Tier</label>
                <select
                  id="serviceType"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x)</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Booking Shipment...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <span className="eyebrow">Shipment Preview</span>
          <h2>Rate Summary</h2>

          <div className="summary-list">
            <div className="parcel-row">
              <span className="meta-label">Origin Hub</span>
              <span className="meta-value">
                {selectedHub ? `${selectedHub.name} (${selectedHub.city})` : 'Not selected'}
              </span>
            </div>
            <div className="parcel-row">
              <span className="meta-label">Destination</span>
              <span className="meta-value">{destinationCity.trim() || '—'}</span>
            </div>
            <div className="parcel-row">
              <span className="meta-label">Weight</span>
              <span className="meta-value">{validWeight} kg</span>
            </div>
            <div className="parcel-row">
              <span className="meta-label">Service</span>
              <span className="meta-value capitalize">{serviceType}</span>
            </div>
          </div>

          <div className="estimate-box">
            <div>
              <span className="meta-label">Estimated Charge</span>
              <p className="formula-hint">Base ₹50 + ₹20/kg{serviceType === 'express' ? ' × 1.5' : ''}</p>
            </div>
            <strong className="estimate-amount">₹{estimate}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BookParcelPage;
