import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminDashboard from './pages/AdminDashboard';
import StoresList from './pages/StoresList';
import OwnerDashboard from './pages/OwnerDashboard';
import { AuthContext } from './auth/AuthProvider';
import TopNav from './components/TopNav';

function RequireAuth({ children, roles }) {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <>
      <TopNav />
      <div className="container mx-auto p-4">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin/*" element={<RequireAuth roles={['system_admin']}><AdminDashboard/></RequireAuth>} />
          <Route path="/stores" element={<RequireAuth roles={['normal_user','system_admin','store_owner']}><StoresList/></RequireAuth>} />
          <Route path="/owner" element={<RequireAuth roles={['store_owner']}><OwnerDashboard/></RequireAuth>} />
          <Route path="/" element={<Navigate to="/stores" />} />
        </Routes>
      </div>
    </>
  );
}
import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminDashboard from './pages/AdminDashboard';
import StoresList from './pages/StoresList';
import OwnerDashboard from './pages/OwnerDashboard';
import { AuthContext } from './auth/AuthProvider';
import TopNav from './components/TopNav';

function RequireAuth({ children, roles }) {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <>
      <TopNav />
      <div className="container mx-auto p-4">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin/*" element={<RequireAuth roles={['system_admin']}><AdminDashboard/></RequireAuth>} />
          <Route path="/stores" element={<RequireAuth roles={['normal_user','system_admin','store_owner']}><StoresList/></RequireAuth>} />
          <Route path="/owner" element={<RequireAuth roles={['store_owner']}><OwnerDashboard/></RequireAuth>} />
          <Route path="/" element={<Navigate to="/stores" />} />
        </Routes>
      </div>
    </>
  );
}
