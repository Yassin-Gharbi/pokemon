# Pokédex

Application React qui affiche la liste paginée des Pokémon et une fiche détail pour chacun, à partir de la [PokéAPI](https://pokeapi.co).

**Site en ligne :** https://pokemon-gamma-indol.vercel.app/

## Stack

React, Vite, React Router, Axios, Jasmine + Testing Library, GitHub Actions, Vercel.

## Lancer le projet

```bash
npm install
npm run dev      # serveur de développement
npm test         # tests unitaires et fonctionnels
npm run build    # build de production (dossier dist)
```

## Stratégie de rendu

L'application est une **SPA en Client-Side Rendering (CSR)**. Vite produit un `index.html` presque vide et un bundle JavaScript : c'est le navigateur qui construit l'interface et qui appelle la PokéAPI. React Router gère la navigation côté client (`/` pour la liste, `/poke/:id` pour la fiche), et un fichier `vercel.json` renvoie toutes les URL vers `index.html` pour que le rafraîchissement d'une page ne donne pas d'erreur 404.

**Pourquoi ce choix :**
- les données viennent d'une API publique, le serveur n'a rien à calculer ;
- pas d'enjeu de référencement fort (application de démonstration) ;
- hébergement statique simple et gratuit, déploiement très rapide.

**Alternatives non retenues :**
- **SSR** (Next.js) : meilleur affichage initial et meilleur SEO, mais demande un serveur Node et une architecture plus lourde ;
- **SSG / ISR** : pages pré-générées (utile avec plus de 1000 fiches), mais la complexité n'est pas justifiée ici.

Pour compenser les limites du CSR, la page de détail est chargée à la demande (voir « Optimisation des performances »).

## Organisation du front-end (inspirée de l'Atomic Design)

```
src/
├── components/     PokeCard.jsx, Pagination.jsx
├── pages/          Home.jsx, PokeDetails.jsx
├── hooks/          usePokemons.js
├── services/       api.js
├── utils/          pokemon.js
├── App.jsx         Routes
└── main.jsx        Point d'entrée
```

| Niveau Atomic Design | Dans l'application |
|---|---|
| Atomes | Éléments simples stylés en CSS : badge de type, bouton « Voir détails » (classes `.badge`, `.btn`) |
| Molécules | `PokeCard` (numéro, image, nom, type, lien) et `Pagination` (précédent / suivant) : petits composants pilotés par des props |
| Pages | `Home` et `PokeDetails` : elles assemblent les composants et sont reliées aux routes |

Les couches techniques sont séparées du visuel : `services/` contient les appels HTTP, `hooks/` la logique de récupération des données, `utils/` des fonctions pures. Les dépendances vont toujours dans le même sens : pages → composants et hooks → services.

## Optimisation des performances

- **Chargement différé de la page de détail (`React.lazy` + `Suspense`)** : le code de `PokeDetails` n'est pas dans le bundle de départ, il n'est téléchargé que lorsque l'utilisateur ouvre une fiche. La page d'accueil se charge donc plus vite.

```jsx
const PokeDetails = lazy(() => import('./pages/PokeDetails'))
// ...
<Suspense fallback={<p className="status">Chargement...</p>}>
  <Routes>...</Routes>
</Suspense>
```

- **Images en chargement différé** : `loading="lazy"` sur les images des cartes, le navigateur ne télécharge que celles qui approchent de l'écran.
- **Imports inutilisés retirés** de `App.jsx` pour alléger le bundle.

## KISS et qualité du code

- **Un hook pour la logique de données** : `usePokemons` regroupe l'appel à l'API, le chargement, l'erreur et l'information « page suivante ». `Home.jsx` est passé d'environ 70 à environ 30 lignes et ne s'occupe plus que de l'affichage.
- **Une responsabilité par fichier** : `PokeCard` affiche une carte, `Pagination` affiche les boutons, `api.js` configure Axios.
- **Fonctions pures dans `utils/pokemon.js`** (`capitalize`, `getIdFromUrl`) : faciles à lire et à tester, sans effet de bord.
- **Code testé** : les tests protègent les refactorisations (le comportement de `Home` est resté identique après l'extraction du hook).

## Gestion d'état

L'état est géré avec les **hooks React**, en séparant les responsabilités :

- **État local de l'interface** : le numéro de page (`useState`) est porté par `Home`, le composant parent, puis transmis à `Pagination` par props (état remonté, flux de données à sens unique).
- **État de chargement des données** : les données, l'état de chargement, l'erreur et `hasNext` sont encapsulés dans le hook personnalisé `usePokemons(page)`. Les composants d'affichage ne connaissent pas la logique réseau et reçoivent simplement des valeurs prêtes à afficher.

```jsx
const [page, setPage] = useState(1)
const { pokemons, loading, error, hasNext } = usePokemons(page)
```

## Tests

Les tests utilisent **Jasmine** (exécuté dans Node avec jsdom pour simuler le navigateur) et **Testing Library**. Les appels réseau sont remplacés par un espion Jasmine (`spyOn`) sur l'API : les tests sont rapides et ne dépendent pas d'Internet.

| Type | Fichier | Ce qui est vérifié |
|---|---|---|
| Unitaire | `src/utils/pokemon.spec.jsx` | `capitalize` met la première lettre en majuscule |
| Unitaire | `src/utils/pokemon.spec.jsx` | `getIdFromUrl` extrait l'identifiant depuis l'URL de la PokéAPI |
| Fonctionnel | `src/pages/Home.spec.jsx` | la page d'accueil affiche les Pokémon renvoyés par l'API |
| Fonctionnel | `src/pages/Home.spec.jsx` | cliquer sur « Voir détails » ouvre la page de détail |

## CI/CD

- **CI (GitHub Actions)** : à chaque push sur `main` et à chaque pull request, le workflow `.github/workflows/ci.yml` installe les dépendances (`npm ci`), lance les tests (`npm test`) puis vérifie que le build passe (`npm run build`).
- **CD (Vercel)** : le dépôt GitHub est relié à Vercel, qui construit et déploie automatiquement le site à chaque push sur `main`. Les autres branches reçoivent une URL de prévisualisation.