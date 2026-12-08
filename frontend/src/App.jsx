// Route table for SwiftParcel: public login page, protected customer pages and the agent panel.
// AgentPanel is loaded with React.lazy, so its code goes into a separate chunk that only agents download.
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// The dynamic import is only executed when this component is actually rendered.
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <>
      {/* NavBar sits above the routes and hides itself when logged out. */}
      <NavBar />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<LoginPage />} />

          {/* Customer-only pages: agents go to /agent and admins back to "/". */}
          <Route element={<ProtectedRoute role="customer" />}>
            <Route path="/book" element={<BookParcelPage />} />
            <Route path="/my-parcels" element={<MyParcelsPage />} />
          </Route>

          {/* Agent-only page. ProtectedRoute checks the role BEFORE <AgentPanel /> is rendered,
              so a non-agent is redirected without downloading the AgentPanel chunk. */}
          <Route element={<ProtectedRoute role="agent" />}>
            <Route
              path="/agent"
              element={
                <Suspense fallback={<p className="muted">Loading agent tools…</p>}>
                  <AgentPanel />
                </Suspense>
              }
            />
          </Route>

          {/* Any unknown URL falls back to the login page. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
