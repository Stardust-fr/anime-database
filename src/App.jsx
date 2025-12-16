import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Favourites from './pages/Favourites.jsx';
import Watchlist from './pages/Watchlist.jsx';
import Watched from './pages/Watched.jsx';
import './css/main.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/favourites" element={<Favourites />} />
      <Route path="/watchlist" element={<Watchlist />} />
      <Route path="/watched" element={<Watched />} />
    </Routes>
  );
}

export default App;