import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function MainNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="main-navbar" aria-label="Primary navigation">
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/favourites">Favourites</NavLink>
      <NavLink to="/watchlist">Watchlist</NavLink>
      <NavLink to="/watched">Watched</NavLink>
      {user && (
        <div className="navbar-user">
          <span className="navbar-username">{user.username}</span>
          <button type="button" className="navbar-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default MainNav;






