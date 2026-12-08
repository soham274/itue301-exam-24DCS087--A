import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [status, setStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId.trim()}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const result = await response.json();
      if (!response.ok) {
        setError(result.message || 'Status update failed.');
        return;
      }

      setMessage(
        `Parcel ${result.data.trackingId} updated to '${result.data.status}'.`
      );
      setParcelId('');
    } catch {
      setError('Unable to update parcel status.');
    }
  }

  return (
    <div className="page-container">
      <div className="card form-card">
        <span className="eyebrow">Dispatch Operations</span>
        <h1>Agent Panel</h1>
        <p className="info-msg">
          Dispatch tools for updating parcel delivery status along the workflow:
          booked → in-transit → out-for-delivery → delivered.
        </p>

        {message && <p className="success-msg">{message}</p>}
        {error && <p className="error-msg">{error}</p>}

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="parcelId">Parcel ID or Tracking ID</label>
            <input
              id="parcelId"
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              required
              placeholder="e.g. SP1733... or MongoDB _id"
            />
          </div>

          <div className="form-group">
            <label htmlFor="nextStatus">Next Status</label>
            <select
              id="nextStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Update Parcel Status
          </button>
        </form>
      </div>
    </div>
  );
}

export default AgentPanel;
