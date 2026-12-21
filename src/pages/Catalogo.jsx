import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'

import {
  actualizarBusqueda,
  limpiarFiltros,
  seleccionarGenero,
} from '../store/filtrosSlice'

import {
  obtenerGeneros,
  obtenerLibros,
} from '../services/librosService'

function Catalogo() {
  const dispatch = useDispatch()

  const generoSeleccionado = useSelector(
    (state) => state.filtros.generoSeleccionado
  )

  const busqueda = useSelector(
    (state) => state.filtros.busqueda
  )

  const [generos, setGeneros] = useState([])
  const [errorGeneros, setErrorGeneros] = useState('')
  const [intento, setIntento] = useState(0)

  const [resultado, setResultado] = useState({
    clave: null,
    libros: [],
    error: '',
  })

  const claveConsulta = `${generoSeleccionado}-${intento}`

  // Consultar los géneros mediante REST
  useEffect(() => {
    const controlador = new AbortController()

    async function cargarGeneros() {
      try {
        const datos = await obtenerGeneros({
          signal: controlador.signal,
        })

        if (!controlador.signal.aborted) {
          setGeneros(datos)
          setErrorGeneros('')
        }
      } catch {
        if (!controlador.signal.aborted) {
          setErrorGeneros(
            'No fue posible cargar los géneros.'
          )
        }
      }
    }

    cargarGeneros()

    return () => controlador.abort()
  }, [])

  // Consultar los libros al cambiar de género
  useEffect(() => {
    const controlador = new AbortController()

    async function cargarLibros() {
      try {
        const datos = await obtenerLibros({
          genero: generoSeleccionado,
          signal: controlador.signal,
        })

        if (!controlador.signal.aborted) {
          setResultado({
            clave: claveConsulta,
            libros: datos,
            error: '',
          })
        }
      } catch (error) {
        if (!controlador.signal.aborted) {
          setResultado({
            clave: claveConsulta,
            libros: [],
            error: error.message,
          })
        }
      }
    }

    cargarLibros()

    return () => controlador.abort()
  }, [generoSeleccionado, claveConsulta])

  const cargando = resultado.clave !== claveConsulta

  const textoBusqueda = busqueda.trim().toLocaleLowerCase('es')

  const librosFiltrados = resultado.libros.filter((libro) => {
    const contenido = [
      libro.titulo,
      libro.autor,
      libro.isbn,
    ]
      .join(' ')
      .toLocaleLowerCase('es')

    return contenido.includes(textoBusqueda)
  })

  return (
    <main className="min-h-screen bg-[#F7F1E6] px-5 py-12 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Encabezado */}
        <header className="mb-10">
          <span className="text-sm font-bold uppercase tracking-widest text-[#B88942]">
            Nuestra colección
          </span>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#173A34] sm:text-5xl">
            Catálogo de libros
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Descubre los libros de nuestra biblioteca,
            explora los géneros literarios y consulta
            la disponibilidad de ejemplares.
          </p>
        </header>

        {/* Filtros */}
        <section
          aria-label="Filtros del catálogo"
          className="rounded-2xl border border-[#173A34]/10 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="genero"
                className="mb-2 block text-sm font-bold text-[#173A34]"
              >
                Género literario
              </label>

              <select
                id="genero"
                value={generoSeleccionado}
                onChange={(evento) =>
                  dispatch(
                    seleccionarGenero(evento.target.value)
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-[#B88942]"
              >
                <option value="Todos">
                  Todos los géneros
                </option>

                {generos.map((genero) => (
                  <option key={genero} value={genero}>
                    {genero}
                  </option>
                ))}

                {generoSeleccionado !== 'Todos' &&
                  !generos.includes(generoSeleccionado) && (
                    <option value={generoSeleccionado}>
                      {generoSeleccionado}
                    </option>
                  )}
              </select>
            </div>

            <div>
              <label
                htmlFor="buscar-libro"
                className="mb-2 block text-sm font-bold text-[#173A34]"
              >
                Buscar libro
              </label>

              <input
                id="buscar-libro"
                type="search"
                placeholder="Título, autor o ISBN..."
                value={busqueda}
                onChange={(evento) =>
                  dispatch(
                    actualizarBusqueda(evento.target.value)
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-[#B88942]"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Puedes combinar los filtros para encontrar
              un libro más rápidamente.
            </p>

            <button
              type="button"
              onClick={() => dispatch(limpiarFiltros())}
              className="font-semibold text-[#173A34] underline underline-offset-4 hover:text-[#B88942]"
            >
              Limpiar filtros
            </button>
          </div>

          {errorGeneros && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {errorGeneros}
            </p>
          )}
        </section>

        {/* Cantidad de resultados */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-[#173A34]">
            Libros disponibles en el catálogo
          </h2>

          {!cargando && !resultado.error && (
            <span
              role="status"
              className="rounded-full bg-[#173A34]/10 px-4 py-2 text-sm font-semibold text-[#173A34]"
            >
              {librosFiltrados.length} resultados
            </span>
          )}
        </div>

        {/* Carga */}
        {cargando && (
          <div
            role="status"
            className="mt-7 rounded-2xl bg-white p-8 text-slate-600"
          >
            Cargando libros...
          </div>
        )}

        {/* Error REST */}
        {!cargando && resultado.error && (
          <div
            role="alert"
            className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <h3 className="text-lg font-bold text-red-800">
              No pudimos cargar los libros
            </h3>

            <p className="mt-2 text-red-700">
              {resultado.error}
            </p>

            <button
              type="button"
              onClick={() =>
                setIntento((actual) => actual + 1)
              }
              className="mt-5 rounded-xl bg-[#173A34] px-6 py-3 font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Sin resultados */}
        {!cargando &&
          !resultado.error &&
          librosFiltrados.length === 0 && (
            <div
              role="status"
              className="mt-7 rounded-2xl bg-white p-8 text-center"
            >
              <p className="text-4xl">📖</p>

              <h3 className="mt-4 text-xl font-bold text-[#173A34]">
                No encontramos libros
              </h3>

              <p className="mt-2 text-slate-600">
                Intenta con otro género o término de búsqueda.
              </p>
            </div>
          )}

        {/* Tarjetas de libros con navegación al detalle */}
        {!cargando &&
          !resultado.error &&
          librosFiltrados.length > 0 && (
            <section
              aria-label="Listado de libros"
              className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {librosFiltrados.map((libro) => (
                <Link
                  key={libro.id}
                  to={`/libros/${libro.id}`}
                  aria-label={`Ver detalle de ${libro.titulo}`}
                  className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88942]"
                >
                  <article
                    className="flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#173A34]/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex min-h-36 items-center justify-between bg-[#173A34] p-6 text-white">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                        {libro.genero}
                      </span>

                      <span
                        aria-hidden="true"
                        className="text-5xl"
                      >
                        📚
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-xl font-extrabold text-[#173A34]">
                        {libro.titulo}
                      </h3>

                      <p className="mt-2 text-slate-600">
                        {libro.autor}
                      </p>

                      <p className="mt-3 text-xs text-slate-500">
                        ISBN: {libro.isbn}
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#F7F1E6] p-3">
                          <p className="text-xs text-slate-500">
                            Disponibles
                          </p>

                          <p className="mt-1 text-2xl font-extrabold text-[#173A34]">
                            {libro.copiasDisponibles}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F7F1E6] p-3">
                          <p className="text-xs text-slate-500">
                            Prestadas
                          </p>

                          <p className="mt-1 text-2xl font-extrabold text-[#B88942]">
                            {libro.copiasPrestadas}
                          </p>
                        </div>
                      </div>

                      <p className="mt-5 text-sm text-slate-500">
                        Total de ejemplares: {libro.copiasTotales}
                      </p>

                      <p className="mt-4 text-sm font-bold text-[#B88942]">
                        Ver detalle del libro →
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </section>
          )}
      </div>
    </main>
  )
}

export default Catalogo
