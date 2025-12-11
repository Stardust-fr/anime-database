import React from 'react'; 
import { Routes, Route } from 'react-router-dom'; 
import Home from './pages/Home.jsx'; import "./css/main.css" 
function App() { 
  return ( 
  <Routes> 
    <Route path="/" element={<Home />} /> 
    <Route path="/favourites" element={<h2>Favourites Page</h2>} /> 
    <Route path="/watchlist" element={<h2>Watchlist Page</h2>} /> 
    <Route path="/watched" element={<h2>Watched Page</h2>} /> 
    </Routes> ); 
  } 
export default App;