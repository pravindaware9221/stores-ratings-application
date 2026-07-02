import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const roleLabel = (role) => {
    if (role === 'STORE_OWNER') return 'Store Owner';
    if (role === 'ADMIN') return 'Admin';
    return 'User';
  };

  return (
    <nav className="navbar" id="navbar">
      <NavLink to="/" className="navbar-brand">
        <div className="navbar-logo">⭐</div>
        <span className="navbar-title">StoreRate</span>
      </NavLink>

      <ul className="navbar-links">
        {user.role === 'ADMIN' && (
          <>
            <li>
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-admin-dashboard"
              >
                <span className="navbar-link-icon">📊</span>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/users"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-admin-users"
              >
                <span className="navbar-link-icon">👥</span>
                Users
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/stores"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-admin-stores"
              >
                <span className="navbar-link-icon">🏪</span>
                Stores
              </NavLink>
            </li>
          </>
        )}

        {user.role === 'USER' && (
          <>
            <li>
              <NavLink
                to="/stores"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-stores"
              >
                <span className="navbar-link-icon">🏪</span>
                Stores
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/change-password"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-change-password"
              >
                <span className="navbar-link-icon">🔑</span>
                Password
              </NavLink>
            </li>
          </>
        )}

        {user.role === 'STORE_OWNER' && (
          <>
            <li>
              <NavLink
                to="/owner/dashboard"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-owner-dashboard"
              >
                <span className="navbar-link-icon">📊</span>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/change-password"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                id="nav-owner-change-password"
              >
                <span className="navbar-link-icon">🔑</span>
                Password
              </NavLink>
            </li>
          </>
        )}
      </ul>

      <div className="navbar-right">
        <div className="navbar-user">
          <div className="navbar-avatar" id="navbar-avatar">
            {getInitials(user.name)}
          </div>
          <div className="navbar-user-info">
            <span className="navbar-user-name" id="navbar-user-name">{user.name}</span>
            <span className="navbar-user-role">{roleLabel(user.role)}</span>
          </div>
        </div>
        <button className="navbar-logout" onClick={handleLogout} id="logout-btn">
          <span>↪</span>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
