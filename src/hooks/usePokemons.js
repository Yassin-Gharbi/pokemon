import { useState, useEffect } from "react"
import api from "../services/api"

const LIMIT = 3

export function usePokemons(page) {
  const [pokemons, setPokemons] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasNext, setHasNext] = useState(true)

  useEffect(() => {
    setLoading(true)
    setError(null)
    const offset = (page - 1) * LIMIT

    api.get(`/pokemon?limit=${LIMIT}&offset=${offset}`)
      .then(res => {
        setHasNext(res.data.next !== null)
        return Promise.all(res.data.results.map(p => api.get(p.url)))
      })
      .then(responses => {
        setPokemons(
          responses.map(r => ({
            id: r.data.id,
            name: r.data.name,
            image: r.data.sprites.front_default,
            element: r.data.types[0].type.name,
          }))
        )
        setLoading(false)
      })
      .catch(() => {
        setError("Erreur lors du chargement")
        setLoading(false)
      })
  }, [page])

  return { pokemons, loading, error, hasNext }
}