import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const { pathname } = useLocation();
  const home = role === 'doctor' ? '/doctor' : role === 'patient' ? '/my-appointments' : '/';
  const links = role === 'doctor' ? [['/doctor', 'Doctor panel']] :
    role === 'patient' ? [['/my-appointments', 'My appointments'], ['/book', 'Book a visit']] : [];
  return <header className="topbar"><div className="nav-inner">
    <Link className="brand" to={home}><img src="/clinic.svg" alt="" />MediSlot</Link>
    {user && <nav aria-label="Main navigation">{links.map(([to, label]) =>
      <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>{label}</Link>)}</nav>}
    {user && <div className="account"><span>{user.name}</span><button className="text-button" onClick={logout}>Sign out</button></div>}
  </div></header>;
}
