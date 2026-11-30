import { useState } from "react"
import { usePokemons } from "../hooks/usePokemons"
import PokeCard from "../components/PokeCard"
import Pagination from "../components/Pagination"

function Home() {
  const [page, setPage] = useState(1)
  const { pokemons, loading, error, hasNext } = usePokemons(page)

  const handlePrev = () => {
    if (page > 1) setPage(page - 1)
  }

  const handleNext = () => {
    if (hasNext) setPage(page + 1)
  }

  return (
    <div>
      <h1 className="page-title">Pokémons</h1>

      {loading && <p className="status">Chargement...</p>}
      {error && <p className="status error">{error}</p>}

      {!loading && !error && pokemons.length === 0 && (
        <p className="status">Aucun pokémon trouvé.</p>
      )}

      <div className="grid">
        {pokemons.map(pokemon => (
          <PokeCard key={pokemon.id} pokemon={pokemon} />
        ))}
      </div>

      <Pagination
        page={page}
        onPrev={handlePrev}
        onNext={handleNext}
        disablePrev={page === 1}
        disableNext={!hasNext}
      />
    </div>
  )
}

export default Home