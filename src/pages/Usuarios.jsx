import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@apollo/client/react'

import {
  OBTENER_USUARIOS_CON_PRESTAMOS,
} from '../services/consultasBiblioteca'

function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha'

  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}`
}

function Usuarios() {
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')

  const {
    data,
    loading,
    error,
    refetch,
  } = useQuery(OBTENER_USUARIOS_CON_PRESTAMOS)

  const usuarios = data?.usuarios ?? []

  const usuariosFiltrados = usuarios
    .filter((usuario) =>
      usuario.nombre
        .toLocaleLowerCase('es')
        .includes(busqueda.trim().toLocaleLowerCase('es'))
    )
    .map((usuario) => ({
      ...usuario,
      prestamos: usuario.prestamos.filter(
        (prestamo) =>
          filtroEstado === 'Todos' ||
          prestamo.estado === filtroEstado
      ),
    }))
    .filter(
      (usuario) =>
        filtroEstado === 'Todos' ||
        usuario.prestamos.length > 0
    )

  const totalPrestamos = usuarios.reduce(
    (total, usuario) =>
      total + usuario.prestamos.length,
    0
  )

  const prestamosActivos = usuarios.reduce(
    (total, usuario) =>
      total +
      usuario.prestamos.filter(
        (prestamo) => prestamo.estado === 'Activo'
      ).length,
    0
  )

  return (
    <main className="min-h-screen bg-[#F7F1E6] px-5 py-12 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Encabezado */}
        <header>
          <span className="text-sm font-bold uppercase tracking-widest text-[#B88942]">
            Gestión de biblioteca
          </span>

          <h1 className="mt-4 text-4xl font-extrabold text-[#173A34] sm:text-5xl">
            Usuarios y préstamos
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Consulta los usuarios de nuestra biblioteca,
            los libros que han solicitado y las fechas
            correspondientes a sus préstamos.
          </p>
        </header>

        {/* Estado de carga */}
        {loading && (
          <div
            role="status"
            className="mt-10 rounded-2xl bg-white p-8 text-slate-600"
          >
            Cargando usuarios y préstamos...
          </div>
        )}

        {/* Estado de error */}
        {!loading && error && (
          <section
            role="alert"
            className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-7"
          >
            <h2 className="text-xl font-bold text-red-800">
              Error al consultar los usuarios
            </h2>

            <p className="mt-3 text-red-700">
              {error.message}
            </p>

            <button
              type="button"
              onClick={() => {
                refetch().catch(() => {})
              }}
              className="mt-5 rounded-xl bg-[#173A34] px-6 py-3 font-semibold text-white"
            >
              Reintentar
            </button>
          </section>
        )}

        {!loading && !error && (
          <>
            {/* Resumen general */}
            <section
              aria-label="Resumen de la biblioteca"
              className="mt-10 grid gap-5 sm:grid-cols-3"
            >
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Usuarios registrados
                </p>

                <p className="mt-3 text-4xl font-extrabold text-[#173A34]">
                  {usuarios.length}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Préstamos registrados
                </p>

                <p className="mt-3 text-4xl font-extrabold text-[#173A34]">
                  {totalPrestamos}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Préstamos activos
                </p>

                <p className="mt-3 text-4xl font-extrabold text-[#B88942]">
                  {prestamosActivos}
                </p>
              </div>
            </section>

            {/* Filtros */}
            <section
              aria-label="Filtros de usuarios"
              className="mt-10 rounded-2xl border border-[#173A34]/10 bg-white p-6 shadow-sm"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="buscar-usuario"
                    className="mb-2 block text-sm font-bold text-[#173A34]"
                  >
                    Buscar usuario
                  </label>

                  <input
                    id="buscar-usuario"
                    type="search"
                    placeholder="Nombre del usuario..."
                    value={busqueda}
                    onChange={(evento) =>
                      setBusqueda(evento.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 outline-none focus:border-[#B88942]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="estado-prestamo"
                    className="mb-2 block text-sm font-bold text-[#173A34]"
                  >
                    Estado del préstamo
                  </label>

                  <select
                    id="estado-prestamo"
                    value={filtroEstado}
                    onChange={(evento) =>
                      setFiltroEstado(evento.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 outline-none focus:border-[#B88942]"
                  >
                    <option value="Todos">
                      Todos los préstamos
                    </option>
                    <option value="Activo">
                      Activos
                    </option>
                    <option value="Devuelto">
                      Devueltos
                    </option>
                  </select>
                </div>
              </div>
            </section>

            {/* Cantidad de usuarios */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-[#173A34]">
                Listado de usuarios
              </h2>

              <span className="rounded-full bg-[#173A34]/10 px-4 py-2 text-sm font-semibold text-[#173A34]">
                {usuariosFiltrados.length} usuarios
              </span>
            </div>

            {/* Sin resultados */}
            {usuariosFiltrados.length === 0 && (
              <div
                role="status"
                className="mt-7 rounded-2xl bg-white p-8 text-center"
              >
                <h3 className="text-xl font-bold text-[#173A34]">
                  No encontramos usuarios
                </h3>

                <p className="mt-3 text-slate-600">
                  Intenta con otro nombre o estado del préstamo.
                </p>
              </div>
            )}

            {/* Tarjetas de usuarios */}
            {usuariosFiltrados.length > 0 && (
              <section
                aria-label="Usuarios de la biblioteca"
                className="mt-7 grid gap-6 lg:grid-cols-2"
              >
                {usuariosFiltrados.map((usuario) => (
                  <article
                    key={usuario.id}
                    className="overflow-hidden rounded-2xl border border-[#173A34]/10 bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-4 bg-[#173A34] p-6 text-white">
                      <div
                        aria-hidden="true"
                        className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-2xl"
                      >
                        👤
                      </div>

                      <div>
                        <h3 className="text-xl font-bold">
                          {usuario.nombre}
                        </h3>

                        <p className="mt-1 text-sm text-emerald-100">
                          {usuario.prestamos.length} préstamos
                          en esta vista
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 p-6">
                      {usuario.prestamos.length === 0 && (
                        <p className="text-slate-500">
                          Este usuario no tiene préstamos
                          registrados.
                        </p>
                      )}

                      {usuario.prestamos.map((prestamo) => (
                        <div
                          key={prestamo.id}
                          className="rounded-xl border border-[#173A34]/10 bg-[#F7F1E6] p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <h4 className="text-lg font-bold text-[#173A34]">
                              {prestamo.libro.titulo}
                            </h4>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                prestamo.estado === 'Activo'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {prestamo.estado}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            Autor: {prestamo.libro.autor}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            ISBN: {prestamo.libro.isbn}
                          </p>

                          <div className="mt-4 space-y-2 text-sm text-slate-600">
                            <p>
                              <strong>Fecha de préstamo:</strong>{' '}
                              {formatearFecha(
                                prestamo.fechaPrestamo
                              )}
                            </p>

                            <p>
                              <strong>Fecha de devolución:</strong>{' '}
                              {formatearFecha(
                                prestamo.fechaDevolucion
                              )}
                            </p>
                          </div>

                          <Link
                            to={`/libros/${prestamo.libro.id}`}
                            className="mt-4 inline-block font-semibold text-[#173A34] underline underline-offset-4 hover:text-[#B88942]"
                          >
                            Ver detalles del libro
                          </Link>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default Usuarios
