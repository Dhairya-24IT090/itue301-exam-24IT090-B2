// Login and register page with a mode toggle.
// Task 1 handles local validation and auth state only; the real API calls arrive in Task 2.
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, logout } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');

  // A logged-in customer or agent never sees the form: each is sent to their landing page.
  if (token && role === 'customer') {
    return <Navigate to="/my-parcels" replace />;
  }

  if (token && role === 'agent') {
    return <Navigate to="/agent" replace />;
  }

  // Admins have no panel, so they stay here and only get a logout button.
  if (token && role === 'admin') {
    return (
      <section className="page page--narrow">
        <h1>SwiftParcel</h1>
        <p className="muted">No admin panel available</p>
        <button type="button" className="btn btn--outline" onClick={logout}>
          Logout
        </button>
      </section>
    );
  }

  // One handler for every input keeps all fields controlled by React state.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previousForm) => ({ ...previousForm, [name]: value }));
  }

  // Switching mode also clears the previous message.
  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login');
    setMessage('');
  }

  // Validation runs before anything else; the API call replaces the message in Task 2.
  function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page

    if (form.password.length < 6) {
      setMessage('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register' && form.phone && !/^\d{10}$/.test(form.phone)) {
      setMessage('Phone must be exactly 10 digits.');
      return;
    }

    setMessage('Backend not connected yet.');
  }

  return (
    <section className="page page--narrow">
      <h1>SwiftParcel</h1>
      <p className="muted">
        {mode === 'login' ? 'Sign in to book and track parcels.' : 'Create a customer account.'}
      </p>

      <form className="card form" onSubmit={handleSubmit}>
        {/* Register-only fields. */}
        {mode === 'register' && (
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
        )}

        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />
        </label>

        {mode === 'register' && (
          <label>
            Phone (optional)
            <input name="phone" value={form.phone} onChange={handleChange} inputMode="numeric" />
          </label>
        )}

        <button type="submit" className="btn btn--primary">
          {mode === 'login' ? 'Login' : 'Register'}
        </button>

        {/* Inline feedback instead of an alert popup. */}
        {message && <p className="form-message">{message}</p>}
      </form>

      <p className="muted">
        {mode === 'login' ? 'New customer?' : 'Already registered?'}{' '}
        <button type="button" className="link-button" onClick={switchMode}>
          {mode === 'login' ? 'Create an account' : 'Back to login'}
        </button>
      </p>
    </section>
  );
}
