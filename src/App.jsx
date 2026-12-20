import { Link, Route, Routes } from 'react-router'

import Inicio from './pages/Inicio'
import Catalogo from './pages/Catalogo'
import DetalleLibro from './pages/DetalleLibro'
import Usuarios from './pages/Usuarios'

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F1E6]">
      {/* Encabezado y navegación principal */}
      <header className="border-b border-[#173A34]/10 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link
            to="/"
            className="text-xl font-extrabold tracking-tight text-[#173A34]"
          >
            📚 Lecturas
            <span className="text-[#B88942]">
              {' '}para Todos
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-[#173A34] sm:text-base">
            <Link
              to="/"
              className="transition hover:text-[#B88942]"
            >
              Inicio
            </Link>

            <Link
              to="/catalogo"
              className="transition hover:text-[#B88942]"
            >
              Catálogo
            </Link>

            <Link
              to="/usuarios"
              className="transition hover:text-[#B88942]"
            >
              Usuarios
            </Link>
          </div>
        </nav>
      </header>

      {/* Contenido principal y rutas */}
      <div className="flex-1">
        <Routes>
          {/* Página de inicio */}
          <Route
            path="/"
            element={<Inicio />}
          />

          {/* Catálogo de libros mediante REST */}
          <Route
            path="/catalogo"
            element={<Catalogo />}
          />

          {/* Detalle del libro mediante REST y GraphQL */}
          <Route
            path="/libros/:id"
            element={<DetalleLibro />}
          />

          {/* Usuarios y préstamos mediante GraphQL */}
          <Route
            path="/usuarios"
            element={<Usuarios />}
          />

          {/* Página no encontrada */}
          <Route
            path="*"
            element={
              <main className="min-h-[70vh] bg-[#F7F1E6] px-5 py-16 text-center">
                <h1 className="text-3xl font-extrabold text-[#173A34]">
                  Página no encontrada
                </h1>

                <p className="mt-4 text-slate-600">
                  La página que intentas visitar no existe.
                </p>

                <Link
                  to="/"
                  className="mt-6 inline-block font-semibold text-[#B88942] underline underline-offset-4 hover:text-[#173A34]"
                >
                  Volver al inicio
                </Link>
              </main>
            }
          />
        </Routes>
      </div>

      {/* Pie de página */}
      <footer className="border-t border-[#173A34]/10 bg-white px-5 py-6 text-center text-sm text-slate-500">
        Lecturas para Todos | Desarrollo Frontend II - PFY2202
      </footer>
    </div>
  )
}

export default App
