import { Link } from 'react-router'

function Inicio() {
  return (
    <main className="min-h-[80vh] bg-[#F7F1E6]">
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-2 md:items-center md:py-24">
        <div>
          <span className="inline-flex rounded-full border border-[#C7974C]/40 bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#8A652F]">
            Biblioteca digital
          </span>

          <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-[#173A34] sm:text-5xl lg:text-6xl">
            Cada libro tiene
            <span className="block text-[#B88942]">
              una historia.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Bienvenido a Lecturas para Todos. Explora nuestra
            colección, consulta la disponibilidad de los
            libros y conoce los préstamos de la biblioteca.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/catalogo"
              className="rounded-xl bg-[#173A34] px-7 py-4 font-semibold text-white transition hover:bg-[#28594F]"
            >
              Explorar catálogo
            </Link>

            <Link
              to="/usuarios"
              className="rounded-xl border border-[#173A34]/20 bg-white px-7 py-4 font-semibold text-[#173A34] transition hover:border-[#173A34]"
            >
              Consultar usuarios
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="rounded-[2rem] bg-[#173A34] p-7 text-white shadow-2xl sm:p-10">
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-xl bg-[#C7974C] p-3 text-2xl">
                📚
              </div>

              <div>
                <p className="text-sm text-emerald-100/70">
                  Nuestra biblioteca
                </p>
                <h2 className="text-2xl font-bold">
                  Lecturas para Todos
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
                <p className="text-sm text-emerald-100/70">
                  Explora nuestra colección
                </p>
                <p className="mt-2 text-xl font-semibold">
                  Libros de distintos géneros
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
                <p className="text-sm text-emerald-100/70">
                  Consulta en línea
                </p>
                <p className="mt-2 text-xl font-semibold">
                  Disponibilidad de ejemplares
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
                <p className="text-sm text-emerald-100/70">
                  Información organizada
                </p>
                <p className="mt-2 text-xl font-semibold">
                  Usuarios y préstamos
                </p>
              </div>
            </div>

            <p className="mt-7 text-center text-sm text-emerald-100/70">
              El conocimiento nos conecta.
            </p>
          </div>

          <div className="absolute -bottom-4 -right-3 rounded-xl border border-[#C7974C]/30 bg-white px-5 py-3 font-semibold text-[#173A34] shadow-lg sm:-right-5">
            📖 Descubre nuevas historias
          </div>
        </div>
      </section>
    </main>
  )
}

export default Inicio
