// Booking form: origin hub, destination city, weight and service type as controlled inputs.
// The estimated charge is derived during render, so it always matches the current input values.
import { useState } from 'react';
import { calculateCharge } from '../utils/charge';

export default function BookParcelPage() {
  // Hubs stay empty until Task 2 loads them from GET /api/v1/hubs.
  const hubs = [];

  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard',
  });
  const [message, setMessage] = useState('');

  // One handler for every input keeps the whole form controlled.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previousForm) => ({ ...previousForm, [name]: value }));
  }

  // Derived value (not state): recomputed on every render from weight and service type.
  const weight = Number(form.weightKg);
  const hasValidWeight = form.weightKg !== '' && weight >= 0.1 && weight <= 30;
  const estimate = hasValidWeight ? calculateCharge(weight, form.serviceType) : null;

  // The POST request is added in Task 2; for now the form just must not reload the page.
  function handleSubmit(event) {
    event.preventDefault();
    setMessage('Backend not connected yet.');
  }

  return (
    <section className="page">
      <h1>Book a Parcel</h1>

      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Origin hub
          <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
            <option value="">Select origin hub</option>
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

        <button type="submit" className="btn btn--primary">
          Book parcel
        </button>

        {message && <p className="form-message">{message}</p>}
      </form>
    </section>
  );
}
