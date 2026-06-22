import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Inventory from './pages/Inventory';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Product from './pages/Product';
import Order from './pages/Order';
import Report from './pages/Report';
import DeliveryStatus from './pages/DeliveryStatus';
import Login from './pages/Login';

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve(existing);
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve(script);
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });

export default function App() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = 'Argon Dashboard React';

    const initTemplate = async () => {
      try {
        await loadScript('/assets/js/plugins/chartjs.min.js');
        await loadScript('/assets/js/plugins/perfect-scrollbar.min.js');
        await loadScript('/assets/js/argon-dashboard-tailwind.js');
      } catch (error) {
        console.error(error);
      }
    };

    initTemplate();
  }, []);

  return (
    <div className="m-0 min-h-screen bg-gray-50 font-sans text-base font-normal leading-default text-slate-500 antialiased dark:bg-slate-900">
      <Routes>
        <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
        <Route
          path="/dashboard"
          element={(
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/inventory"
          element={(
            <ProtectedRoute>
              <Inventory />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/order"
          element={(
            <ProtectedRoute>
              <Order /> 
            </ProtectedRoute>
          )}
        />
        <Route
          path="/report"
          element={(
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/delivery-status"
          element={(
            <ProtectedRoute>
              <DeliveryStatus />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/profile"
          element={(
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/product"
          element={(
            <ProtectedRoute>
              <Product />
            </ProtectedRoute>
          )}
        />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      </Routes>
    </div>
  );
}
