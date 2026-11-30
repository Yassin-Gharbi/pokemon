import { lazy, Suspense } from 'react'
import './App.css'
import { Route, Routes, Link } from 'react-router-dom'
import Home from './pages/Home'

const PokeDetails = lazy(() => import('./pages/PokeDetails'))

function App() {
  return (
    <>
      <nav>
        <Link to="/">Home</Link>
      </nav>
      <Suspense fallback={<p className="status">Chargement...</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/poke/:id" element={<PokeDetails />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default App