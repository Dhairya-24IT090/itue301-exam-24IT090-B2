// Route table for SwiftParcel: public login page, protected customer pages and the agent panel.
// AgentPanel is imported normally here; Task 2 converts it to React.lazy for the bundle measurement.
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import AgentPanel from './pages/AgentPanel';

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

          {/* Agent-only page: a logged-in non-agent is sent to /my-parcels. */}
          <Route element={<ProtectedRoute role="agent" />}>
            <Route path="/agent" element={<AgentPanel />} />
          </Route>

          {/* Any unknown URL falls back to the login page. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
