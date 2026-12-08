import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  function linkClass(path) {
    return location.pathname === path ? 'nav-link active' : 'nav-link';
  }

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <div className="navbar-brand">
          <Link to="/" className="brand-link">
            <span className="brand-mark">SP</span>
            <span>SwiftParcel</span>
          </Link>
        </div>

        <div className="navbar-links">
          <Link to="/" className={linkClass('/')}>
            Login
          </Link>
          <Link to="/book" className={linkClass('/book')}>
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={linkClass('/my-parcels')}>
            My Parcels
          </Link>
          <Link to="/agent" className={linkClass('/agent')}>
            Agent Panel
          </Link>
        </div>

        <div className="navbar-user">
          {token && customer ? (
            <>
              <span className="user-pill">
                <span className="user-dot" />
                {customer.name}
                <span className="user-role">{role}</span>
              </span>
              <button type="button" className="btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="user-pill muted">Guest</span>
          )}
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
