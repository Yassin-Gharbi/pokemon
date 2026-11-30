import { capitalize, getIdFromUrl } from './pokemon'

describe('pokemon utils', () => {
    it('should capitalize the first letter of a name', () => {
        // Given : un nom en minuscules
        // When : j'appelle capitalize
        const result = capitalize('pikachu')

        // Then : la première lettre est en majuscule
        expect(result).toBe('Pikachu')
    })

    it('should extract the id from a PokéAPI url', () => {
        // Given : l'URL d'un Pokémon
        // When : j'appelle getIdFromUrl
        const result = getIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')

        // Then : j'obtiens son identifiant
        expect(result).toBe(25)
    })
})