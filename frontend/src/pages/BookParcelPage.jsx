// Booking form: origin hub, destination city, weight and service type as controlled inputs.
// Hubs come from GET /hubs and the booking goes to POST /parcels; the charge is always the server's.
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookParcel, fetchHubs } from '../services/api';
import { calculateCharge } from '../utils/charge';

// Empty values so the form can be reset after a successful booking.
const EMPTY_FORM = { originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' };

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load the hub list once on mount so the dropdown shows real hubs.
  useEffect(() => {
    let cancelled = false;

    async function loadHubs() {
      try {
        const data = await fetchHubs();
        if (!cancelled) setHubs(data);
      } catch (error) {
        if (cancelled) return;
        // A 401 cannot be fixed here, so log out and let ProtectedRoute send the user to "/".
        if (error.status === 401) {
          logout();
          return;
        }
        setMessage('Unable to load hubs. Please try again.');
      } finally {
        if (!cancelled) setHubsLoading(false);
      }
    }

    loadHubs();
    return () => {
      cancelled = true;
    };
  }, [logout]);

  // One handler for every input keeps the whole form controlled.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previousForm) => ({ ...previousForm, [name]: value }));
  }

  // Derived value (not state): recomputed on every render from weight and service type.
  const weight = Number(form.weightKg);
  const hasValidWeight = form.weightKg !== '' && weight >= 0.1 && weight <= 30;
  const estimate = hasValidWeight ? calculateCharge(weight, form.serviceType) : null;

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setTrackingId('');
    setSubmitting(true);

    try {
      // weightKg is sent as a number and no charge is sent: the server computes the charge.
      const parcel = await bookParcel(
        {
          originHubId: form.originHubId,
          destinationCity: form.destinationCity,
          weightKg: Number(form.weightKg),
          serviceType: form.serviceType,
        },
        token,
      );

      setTrackingId(parcel.trackingId);
      setForm(EMPTY_FORM); // clear the form after a successful booking
    } catch (error) {
      if (error.status === 401) {
        logout();
        return;
      }
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page">
      <h1>Book a Parcel</h1>

      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Origin hub
          <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
            <option value="">{hubsLoading ? 'Loading...' : 'Select origin hub'}</option>
            {/* Non-operational hubs are listed but disabled, so they cannot be booked from. */}
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} — {hub.city}
                {hub.isOperational ? '' : ' (not operational)'}
              </option>
            ))}
          </select>
        </label>

        <label>
          Destination city
          <input
            name="destinationCity"
            value={form.destinationCity}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            name="weightKg"
            value={form.weightKg}
            onChange={handleChange}
            min="0.1"
            max="30"
            step="0.1"
            required
          />
        </label>

        <label>
          Service type
          <select name="serviceType" value={form.serviceType} onChange={handleChange}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>

        {/* Live estimate: shows the rupee value once the weight is within 0.1 - 30 kg. */}
        <p className="estimate">Estimated charge: ₹{estimate ?? '___'}</p>

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Booking…' : 'Book parcel'}
        </button>

        {/* Tracking id returned by the server, shown after a successful booking. */}
        {trackingId && (
          <p className="form-success">
            Parcel booked. Tracking ID: <strong>{trackingId}</strong>
          </p>
        )}

        {message && <p className="form-message">{message}</p>}
      </form>
    </section>
  );
}
