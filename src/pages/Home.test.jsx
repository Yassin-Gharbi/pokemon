import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import api from '../services/api'
import Home from './Home'

// On remplace l'API par un faux : aucun appel réseau pendant les tests
jest.mock('../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn() },
}))

const makePokemon = (id, name, type) => ({
    id,
    name,
    sprites: { front_default: `${name}.png` },
    types: [{ type: { name: type } }],
})

const pokemons = {
    1: makePokemon(1, 'bulbasaur', 'grass'),
    2: makePokemon(2, 'ivysaur', 'grass'),
    3: makePokemon(3, 'venusaur', 'grass'),
}

const list = {
    next: 'https://pokeapi.co/api/v2/pokemon?offset=3&limit=3',
    results: [1, 2, 3].map((id) => ({
        name: pokemons[id].name,
        url: `https://pokeapi.co/api/v2/pokemon/${id}/`,
    })),
}

const renderHome = () =>
    render(
        <MemoryRouter initialEntries={['/']}>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/poke/:id" element={<p>Fiche détail</p>} />
            </Routes>
        </MemoryRouter>
    )

beforeEach(() => {
    api.get.mockImplementation((url) => {
        // Appel de la liste : /pokemon?limit=3&offset=0
        if (url.startsWith('/pokemon?')) {
            return Promise.resolve({ data: list })
        }
        // Appel d'un Pokémon : https://pokeapi.co/api/v2/pokemon/1/
        const id = Number(url.split('/').filter(Boolean).pop())
        return Promise.resolve({ data: pokemons[id] })
    })
})

describe('Home', () => {
    it('should display the pokemons returned by the API', async () => {
        // Given : l'API renvoie trois Pokémon
        // When : j'ouvre la page d'accueil
        renderHome()

        // Then : les trois Pokémon s'affichent
        expect(await screen.findByText('bulbasaur')).toBeInTheDocument()
        expect(screen.getByText('ivysaur')).toBeInTheDocument()
        expect(screen.getByText('venusaur')).toBeInTheDocument()
    })

    it('should open the details page when clicking on "Voir détails"', async () => {
        // Given : la liste est affichée
        renderHome()
        await screen.findByText('bulbasaur')

        // When : je clique sur "Voir détails" du premier Pokémon
        fireEvent.click(screen.getAllByText('Voir détails')[0])

        // Then : je suis envoyé vers la page de détail
        expect(await screen.findByText('Fiche détail')).toBeInTheDocument()
    })
})