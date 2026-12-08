// Customer parcel list: fetches the logged-in customer's parcels, filters them client-side
// and cancels a parcel by replacing only that parcel in state.
import { useEffect, useState } from 'react';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { cancelParcel, fetchMyParcels } from '../services/api';

// Filter options: "all" plus every parcel status.
const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionError, setActionError] = useState('');

  // Fetch once on mount. loading is reset in finally, so both success and failure end the spinner.
  useEffect(() => {
    let cancelled = false;

    async function loadParcels() {
      try {
        const data = await fetchMyParcels(token);
        if (!cancelled) setParcels(data);
      } catch (requestError) {
        if (cancelled) return;

        // An expired or invalid token cannot be fixed on this page: log out and let the guard redirect.
        if (requestError.status === 401) {
          logout();
          return;
        }

        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadParcels();
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  // Filtering happens at render time on the already-fetched array, so no new request is made.
  const visibleParcels =
    statusFilter === 'all' ? parcels : parcels.filter((parcel) => parcel.status === statusFilter);

  async function handleCancel(trackingId) {
    setActionError('');

    // ParcelCard knows the trackingId; the API needs the _id, so look it up in the loaded list.
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;

    try {
      const updatedParcel = await cancelParcel(parcel._id, token);

      // Replace only this parcel. The cancel response may not have a populated originHubId,
      // so the existing fields are spread first and only the changed ones are overwritten.
      setParcels((currentParcels) =>
        currentParcels.map((item) =>
          item._id === updatedParcel._id ? { ...item, ...updatedParcel } : item,
        ),
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        return;
      }
      setActionError(requestError.message || 'Unable to cancel this parcel. Please try again.');
    }
  }

  if (loading) {
    return (
      <section className="page">
        <h1>My Parcels</h1>
        <p className="muted">Loading...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page">
        <h1>My Parcels</h1>
        <p className="form-message">{error}</p>
      </section>
    );
  }

  return (
    <section className="page">
      <header className="page__header">
        <h1>My Parcels</h1>

        {/* Changing the filter only re-renders; it never calls the API. */}
        <label className="filter">
          Status
          <select value={statusFilter} onChange={(changeEvent) => setStatusFilter(changeEvent.target.value)}>
            {FILTERS.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All' : status}
              </option>
            ))}
          </select>
        </label>
      </header>

      {/* Cancel failures (for example a parcel that already left the hub) show inline. */}
      {actionError && <p className="form-message">{actionError}</p>}

      {visibleParcels.length === 0 ? (
        <p className="muted">No parcels to show</p>
      ) : (
        <div className="parcel-grid">
          {visibleParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
