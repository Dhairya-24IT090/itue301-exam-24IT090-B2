// Top navigation bar: shows role-based links and a logout button.
// It uses <Link> so navigation happens without a full page reload, and it is hidden when logged out.
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();

  // Logged-out users only see the login page, so the bar stays out of the way.
  if (!token) {
    return null;
  }

  // Clear the session first, then send the user back to the login page.
  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        SwiftParcel
      </Link>

      <div className="navbar__links">
        {/* Customers book parcels and track their own parcels. */}
        {role === 'customer' && (
          <>
            <Link to="/book">Book</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}

        {/* Agents only have the agent panel. */}
        {role === 'agent' && <Link to="/agent">Agent Panel</Link>}

        {/* Admins have no panel, so they only get the name and Logout. */}
        <span className="navbar__user">{customer?.name}</span>
        <button type="button" className="btn btn--ghost" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
