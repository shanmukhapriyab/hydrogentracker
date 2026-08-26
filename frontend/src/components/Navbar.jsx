import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="navbar">
      <Link to="/" className="navbar-brand" style={{ textDecoration: 'none', color: 'inherit' }}>
        <span className="h2-mark">H2</span>
        Hydrogen Tracker
      </Link>
      <div className="navbar-links">
        <span className="role-badge">{user.role}</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{user.name}</span>
        <button className="btn btn-secondary" onClick={logout}>Log out</button>
      </div>
    </div>
  );
}
