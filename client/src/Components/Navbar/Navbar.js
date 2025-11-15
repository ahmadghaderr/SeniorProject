import React, { useState, useEffect } from 'react';
import './Navbar.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const loggedInStatus = localStorage.getItem('isLoggedIn') === 'true';
    setIsLoggedIn(loggedInStatus);
  }, [location.pathname]);

  const toggleMenu = () => {
    if (isMobile) {
      setMenuOpen(!menuOpen);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.setItem('isLoggedIn', 'false');
    setIsLoggedIn(false);
    navigate('/login');
  };

  const handleAddPropertyClick = (e) => {
    if (!isLoggedIn) {
      e.preventDefault();
      navigate('/login', { state: { from: '/add-property' } });
    }
  };

  const shouldShowLink = (path) => {
    if (path === '/home') {
      return location.pathname !== '/home' && location.pathname !== '/';
    }
    return location.pathname !== path;
  };

  return (
    <div className="Navbar">
      <div className="hamburger" onClick={toggleMenu}>
        &#9776;
      </div>

      <div className="logo">
        Estate<span className="logo-blue">Ease</span>
      </div>

      <div className="nav-center">
        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {shouldShowLink('/home') && <li><Link to="/home">Home</Link></li>}
          {shouldShowLink('/property') && <li><Link to="/property">Properties</Link></li>}
          {shouldShowLink('/user-portal') && <li><Link to="/user-portal">User Portal</Link></li>}
          {shouldShowLink('/add-property') && (
            <li>
              <Link
                to="/add-property"
                onClick={handleAddPropertyClick}
              >
                Add Property
              </Link>
            </li>
          )}
          {shouldShowLink('/map') && <li><Link to="/map">Map</Link></li>}
          {shouldShowLink('/subscribe') && <li><Link to="/subscribe">Subscribe</Link></li>}
        </ul>
      </div>

      <div className={`sidebar ${menuOpen ? 'open' : ''}`}>
        {shouldShowLink('/home') && <Link to="/home" onClick={toggleMenu}>Home</Link>}
        {shouldShowLink('/property') && <Link to="/property" onClick={toggleMenu}>Properties</Link>}
        {shouldShowLink('/user-portal') && <Link to="/user-portal" onClick={toggleMenu}>User Portal</Link>}
        {shouldShowLink('/add-property') && (
          <Link 
            to="/add-property" 
            onClick={(e) => {
              if (!isLoggedIn) {
                e.preventDefault();
                navigate('/login', { state: { from: '/add-property' } });
              }
              toggleMenu();
            }}
          >
            Add Property
          </Link>
        )}
        {shouldShowLink('/map') && <Link to="/map" onClick={toggleMenu}>Map</Link>}
        {shouldShowLink('/subscribe') && <Link to="/subscribe" onClick={toggleMenu}>Subscribe</Link>}
      </div>

      <div className={`overlay ${menuOpen ? 'show' : ''}`} onClick={toggleMenu}></div>

      <div className="login-button flexCenter">
        {isLoggedIn && location.pathname !== '/login' && (
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        )}
        {!isLoggedIn && shouldShowLink('/login') && (
          <Link to="/login" className="login-btn">Login</Link>
        )}
      </div>
    </div>
  );
};

export default Navbar;
