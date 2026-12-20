import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@apollo/client/react'

import { obtenerLibroPorId } from '../services/librosService'
import { OBTENER_PRESTAMOS_LIBRO } from '../services/consultasBiblioteca'

function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha'

  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}`
}

function DetalleLibro() {
  const { id } = useParams()
  const libroId = Number(id)

  const idValido =
    Number.isSafeInteger(libroId) && libroId > 0

  const [intento, setIntento] = useState(0)

  const [resultado, setResultado] = useState({
    clave: '',
    libro: null,
    error: '',
  })

  const claveConsulta = `${libroId}-${intento}`

  // REST: consultar los datos generales del libro
  useEffect(() => {
    if (!idValido) return

    const controlador = new AbortController()

    async function cargarLibro() {
      try {
        const libro = await obtenerLibroPorId(libroId, {
          signal: controlador.signal,
        })

        if (!controlador.signal.aborted) {
          setResultado({
            clave: claveConsulta,
            libro,
            error: '',
          })
        }
      } catch (error) {
        if (!controlador.signal.aborted) {
          setResultado({
            clave: claveConsulta,
            libro: null,
            error: error.message,
          })
        }
      }
    }

    cargarLibro()

    return () => controlador.abort()
  }, [libroId, idValido, claveConsulta])

  // GraphQL: consultar los usuarios con préstamos activos
  const {
    data,
    loading: cargandoGraphQL,
    error: errorGraphQL,
    refetch,
  } = useQuery(OBTENER_PRESTAMOS_LIBRO, {
    variables: {
      libroId: idValido ? libroId : 0,
    },
    skip: !idValido,
  })

  const cargandoRest =
    idValido && resultado.clave !== claveConsulta

  const libro = resultado.libro

  const prestamosActivos = data?.prestamosLibro ?? []

  if (!idValido) {
    return (
      <main className="min-h-screen bg-[#F7F1E6] px-5 py-16">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold text-[#173A34]">
            Identificador de libro inválido
          </h1>

          <Link
            to="/catalogo"
            className="mt-6 inline-block font-semibold text-[#B88942] underline"
          >
            Volver al catálogo
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F7F1E6] px-5 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/catalogo"
          className="font-semibold text-[#173A34] hover:underline"
        >
          ← Volver al catálogo
        </Link>

        {cargandoRest && (
          <p role="status" className="mt-10 text-slate-600">
            Cargando información del libro...
          </p>
        )}

        {!cargandoRest && resultado.error && (
          <section
            role="alert"
            className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-7"
          >
            <h1 className="text-xl font-bold text-red-800">
              Error al consultar el libro
            </h1>

            <p className="mt-3 text-red-700">
              {resultado.error}
            </p>

            <button
              type="button"
              onClick={() => setIntento((actual) => actual + 1)}
              className="mt-5 rounded-xl bg-[#173A34] px-6 py-3 font-semibold text-white"
            >
              Reintentar
            </button>
          </section>
        )}

        {!cargandoRest && !resultado.error && !libro && (
          <section
            role="status"
            className="mt-10 rounded-2xl bg-white p-8"
          >
            <h1 className="text-2xl font-bold text-[#173A34]">
              Libro no encontrado
            </h1>

            <p className="mt-3 text-slate-600">
              No encontramos el libro solicitado.
            </p>
          </section>
        )}

        {!cargandoRest && !resultado.error && libro && (
          <>
            <header className="mt-10 overflow-hidden rounded-3xl bg-[#173A34] text-white shadow-xl">
              <div className="grid gap-7 p-7 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <span className="inline-block rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                    {libro.genero}
                  </span>

                  <h1 className="mt-5 text-3xl font-extrabold sm:text-5xl">
                    {libro.titulo}
                  </h1>

                  <p className="mt-4 text-xl text-emerald-100">
                    {libro.autor}
                  </p>

                  <p className="mt-4 text-sm text-emerald-100/80">
                    ISBN: {libro.isbn}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="text-center text-7xl"
                >
                  📖
                </div>
              </div>
            </header>

            <section
              aria-label="Disponibilidad del libro"
              className="mt-8 grid gap-4 sm:grid-cols-3"
            >
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="font-medium text-slate-500">
                  Copias totales
                </p>

                <p className="mt-3 text-4xl font-extrabold text-[#173A34]">
                  {libro.copiasTotales}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="font-medium text-slate-500">
                  Copias disponibles
                </p>

                <p className="mt-3 text-4xl font-extrabold text-emerald-700">
                  {libro.copiasDisponibles}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="font-medium text-slate-500">
                  Copias prestadas
                </p>

                <p className="mt-3 text-4xl font-extrabold text-[#B88942]">
                  {libro.copiasPrestadas}
                </p>
              </div>
            </section>

            <section className="mt-12">
              <div>
                <span className="text-sm font-bold uppercase tracking-widest text-[#B88942]">
                  Consulta mediante GraphQL
                </span>

                <h2 className="mt-3 text-3xl font-extrabold text-[#173A34]">
                  Usuarios con préstamos activos
                </h2>

                <p className="mt-3 text-slate-600">
                  Personas que actualmente tienen un ejemplar
                  de este libro en préstamo.
                </p>
              </div>

              {cargandoGraphQL && (
                <p
                  role="status"
                  className="mt-7 rounded-2xl bg-white p-7 text-slate-600"
                >
                  Consultando préstamos...
                </p>
              )}

              {!cargandoGraphQL && errorGraphQL && (
                <div
                  role="alert"
                  className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-7"
                >
                  <h3 className="font-bold text-red-800">
                    No se pudieron consultar los préstamos.
                  </h3>

                  <p className="mt-2 text-red-700">
                    {errorGraphQL.message}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      refetch().catch(() => {})
                    }}
                    className="mt-5 rounded-xl bg-[#173A34] px-5 py-3 font-semibold text-white"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {!cargandoGraphQL &&
                !errorGraphQL &&
                prestamosActivos.length === 0 && (
                  <p
                    role="status"
                    className="mt-7 rounded-2xl bg-white p-7 text-slate-600"
                  >
                    Este libro no tiene préstamos activos.
                  </p>
                )}

              {!cargandoGraphQL &&
                !errorGraphQL &&
                prestamosActivos.length > 0 && (
                  <div className="mt-7 grid gap-4 md:grid-cols-2">
                    {prestamosActivos.map((prestamo) => (
                      <article
                        key={prestamo.id}
                        className="rounded-2xl border border-[#173A34]/10 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="text-xl font-bold text-[#173A34]">
                            {prestamo.usuario.nombre}
                          </h3>

                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                            {prestamo.estado}
                          </span>
                        </div>

                        <div className="mt-5 space-y-3 text-sm text-slate-600">
                          <p>
                            <strong>Fecha de préstamo:</strong>{' '}
                            {formatearFecha(prestamo.fechaPrestamo)}
                          </p>

                          <p>
                            <strong>Fecha de devolución:</strong>{' '}
                            {formatearFecha(prestamo.fechaDevolucion)}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default DetalleLibro
