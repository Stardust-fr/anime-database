import React from 'react'

function Sidebar({topAnime, onAnimeClick}) {
  const handleClick = (e, anime) => {
    e.preventDefault();
    if (onAnimeClick) {
      onAnimeClick(anime);
    }
  };

  return (
    <aside>
        <nav>
            <h3>Top Anime</h3>
            {topAnime.map(anime=>{
                return(
                    <a 
                        href="#" 
                        onClick={(e) => handleClick(e, anime)}
                        key={anime.mal_id}
                        className="sidebar-anime-link">
                        {anime.title}
                    </a>
                )
            })}
        </nav>
    </aside>
  )
}

export default Sidebar