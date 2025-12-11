import React, { useState, useEffect } from 'react';
import AnimeCard from '../components/AnimeCard';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';


function Home() {
  const [topAnime, SetTopAnime]=useState([]);
  const [animeList, SetAnimeList] = useState([]);
  const [search, SetSearch] = useState("");

  const GetTopAnime = async () =>{
    try{
      const temp=await fetch("https://api.jikan.moe/v4/top/anime?filter=bypopularity")
        .then(res=>res.json());
      
      SetTopAnime(temp.data.slice(0,5));
    }

    catch(err){
      console.log("Error fetching top anime:",err);
    }
  }
  useEffect(()=>{
    GetTopAnime();    
  },[])

  const HandleSearch = e=>{
    e.preventDefault();
    FetchAnime(search);
  }
  
  const FetchAnime = async (query) => {
    try {
      const temp = await fetch(`https://api.jikan.moe/v4/anime?q=${query}`)
        .then(res => res.json());

      SetAnimeList(temp.data); 
    } catch (err) {
      console.error("Error fetching anime search results:", err);
    }
  };

  return (
    <div className='content-wrap'>
        <Sidebar topAnime={topAnime}></Sidebar>
        <main>
        <div className="main-head">
            <nav className="main-navbar">
            <Link to="/favourites">Favourites</Link>
            <Link to="/watchlist">Watchlist</Link>
            <Link to="/watched">Watched</Link>
            </nav>

            <form className="search-box" onSubmit={HandleSearch}>
            <input
                type="search"
                placeholder="Search for Anime"
                required
                value={search}
                onChange={(e) => SetSearch(e.target.value)}
            />
            </form>
        </div>

        <div className="anime-list">
            {animeList && animeList.length > 0 ? (
            animeList.map((anime) => (
                <div className="anime-card" key={anime.mal_id}>
                <AnimeCard anime={anime} />
                </div>
            ))
            ) : (
            <p>No anime found. Try searching!</p>
            )}
        </div>
    </main>
    </div>
  );
}

export default Home;
