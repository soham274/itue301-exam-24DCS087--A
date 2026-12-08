import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          SwiftParcel
        </Link>
      </div>

      <div className="navbar-links">
        <Link to="/">Login</Link>
        <Link to="/book">Book Parcel</Link>
        <Link to="/my-parcels">My Parcels</Link>
        <Link to="/agent">Agent Panel</Link>
      </div>

      <div className="navbar-user">
        {token && customer ? (
          <>
            <span className="user-info">
              {customer.name} ({role})
            </span>
            <button type="button" className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <span className="user-info">Guest</span>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
