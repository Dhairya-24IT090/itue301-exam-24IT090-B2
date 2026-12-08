// Route guard: blocks a route unless the user has a token and the required role.
// It renders <Outlet /> (the nested route) only when access is allowed.
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role: requiredRole }) {
  const { token, role } = useAuth();

  // No token at all: always go back to the login page.
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Agent-only route: a logged-in customer or admin is sent to the customer landing page.
  if (requiredRole === 'agent' && role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  // Customer-only routes: agents go to their panel, admins have no panel so they stay on "/".
  if (requiredRole === 'customer' && role !== 'customer') {
    return <Navigate to={role === 'agent' ? '/agent' : '/'} replace />;
  }

  return <Outlet />;
}
