import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import AppPage from './pages/AppPage';

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/"      element={user ? <Navigate to="/app" /> : <LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/app" /> : <AuthPage mode="login" />} />
      <Route path="/register" element={user ? <Navigate to="/app" /> : <AuthPage mode="register" />} />
      <Route path="/app/*" element={user ? <AppPage /> : <Navigate to="/" />} />
    </Routes>
  );
}
