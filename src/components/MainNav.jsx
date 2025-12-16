import React from 'react';
import { NavLink } from 'react-router-dom';

function MainNav() {
  return (
    <nav className="main-navbar">
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/favourites">Favourites</NavLink>
      <NavLink to="/watchlist">Watchlist</NavLink>
      <NavLink to="/watched">Watched</NavLink>
    </nav>
  );
}

export default MainNav;






