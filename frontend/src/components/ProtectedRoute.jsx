import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role: required, children }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role !== required) {
    const home = role === 'doctor' ? '/doctor' : role === 'patient' ? '/my-appointments' : '/';
    return <Navigate to={home} replace />;
  }
  return children;
}
