import React from 'react'
import AnimeCard from './AnimeCard'
import {Link} from "react-router-dom"

function MainContent(props) {
  return (
    <main>
        <div className='main-head'>
            <nav className='main-navbar'>
                <Link to="/favourites">Favourites</Link>
                <Link to="/watchlist">Watchlist</Link>
                <Link to="/watched">Watched</Link>
            </nav>
            <form className='search-box' 
                onSubmit={props.HandleSearch}>
                <input 
                    type="search" 
                    placeholder='Search for Anime' required
                    value={props.search}
                    onChange={e=>props.SetSearch(e.target.value)}
                ></input>
            </form>
        </div>
        <div className='anime-list'>
            {props.animeList.map(anime=>{
                return(
                    <div className='anime-card'>
                        <AnimeCard 
                            anime={anime}
                            key={anime.mal_id} />
                    </div>

            )})

            }
        </div>
    </main>
  )
}

export default MainContent