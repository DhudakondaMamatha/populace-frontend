import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ApplicationShell } from './components/shell/ApplicationShell';
import { ToastProvider } from './components/ui/ToastProvider';
import { LoginPage, SignupPage } from './pages';

export default function App() {
  return (
    <>
      <ToastProvider />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected routes - ApplicationShell handles mode switching */}
        <Route path="/*" element={
          <ProtectedRoute>
            <ApplicationShell />
          </ProtectedRoute>
        } />
      </Routes>
    </>
  );
}
