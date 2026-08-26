import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import ProducerDashboard from './pages/ProducerDashboard';
import LogisticsDashboard from './pages/LogisticsDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';

function RoleRoute({ allow, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allow.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const map = {
    producer: '/producer',
    logistics: '/logistics',
    customer: '/customer',
    admin: '/admin'
  };
  return <Navigate to={map[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <div className="app-shell" style={{ flexDirection: 'column' }}>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<HomeRedirect />} />
          <Route
            path="/producer"
            element={
              <RoleRoute allow={['producer', 'admin']}>
                <ProducerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/logistics"
            element={
              <RoleRoute allow={['logistics', 'admin']}>
                <LogisticsDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/customer"
            element={
              <RoleRoute allow={['customer', 'admin']}>
                <CustomerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <RoleRoute allow={['admin']}>
                <AdminDashboard />
              </RoleRoute>
            }
          />
        </Routes>
      </div>
    </div>
  );
}
