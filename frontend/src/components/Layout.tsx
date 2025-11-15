import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout = () => {
  const { logout, user } = useAuth();
  const location = useLocation();

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-brand">Screens & Playlists</div>
        <div className="nav-links">
          <Link
            to="/screens"
            className={location.pathname === '/screens' ? 'active' : ''}
          >
            Screens
          </Link>
          <Link
            to="/playlists"
            className={location.pathname === '/playlists' ? 'active' : ''}
          >
            Playlists
          </Link>
        </div>
        <div className="nav-user">
          <span>{user?.email}</span>
          <span className="nav-role">({user?.role})</span>
          <button onClick={logout} className="logout-button">
            Logout
          </button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;

