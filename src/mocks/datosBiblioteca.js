export const libros = [
  { id: 1, titulo: 'El faro de papel', autor: 'Elena Morales', isbn: '9780000000019', genero: 'Novela', copiasTotales: 5 },
  { id: 2, titulo: 'El jardín de invierno', autor: 'Daniel Herrera', isbn: '9780000000026', genero: 'Novela', copiasTotales: 3 },
  { id: 3, titulo: 'Cartas desde el puerto', autor: 'Lucía Fuentes', isbn: '9780000000033', genero: 'Novela', copiasTotales: 4 },

  { id: 4, titulo: 'La torre de cristal', autor: 'Andrés Vega', isbn: '9780000000040', genero: 'Fantasía', copiasTotales: 4 },
  { id: 5, titulo: 'El bosque de las estrellas', autor: 'Isabel Rojas', isbn: '9780000000057', genero: 'Fantasía', copiasTotales: 3 },
  { id: 6, titulo: 'Guardianes del amanecer', autor: 'Tomás Rivera', isbn: '9780000000064', genero: 'Fantasía', copiasTotales: 2 },

  { id: 7, titulo: 'Órbita silenciosa', autor: 'Sofía Castillo', isbn: '9780000000071', genero: 'Ciencia ficción', copiasTotales: 4 },
  { id: 8, titulo: 'Memorias de Marte', autor: 'Gabriel Soto', isbn: '9780000000088', genero: 'Ciencia ficción', copiasTotales: 3 },
  { id: 9, titulo: 'Horizonte 2140', autor: 'Valentina Reyes', isbn: '9780000000095', genero: 'Ciencia ficción', copiasTotales: 5 },

  { id: 10, titulo: 'La última llave', autor: 'Martín Salazar', isbn: '9780000000101', genero: 'Misterio', copiasTotales: 2 },
  { id: 11, titulo: 'Sombras en la estación', autor: 'Camila Duarte', isbn: '9780000000118', genero: 'Misterio', copiasTotales: 3 },
  { id: 12, titulo: 'El caso del reloj', autor: 'Nicolás Pérez', isbn: '9780000000125', genero: 'Misterio', copiasTotales: 4 },
]

export const usuarios = [
  { id: 1, nombre: 'Camila Torres' },
  { id: 2, nombre: 'Felipe Rojas' },
  { id: 3, nombre: 'Valentina Muñoz' },
  { id: 4, nombre: 'Diego Herrera' },
  { id: 5, nombre: 'Constanza Silva' },
  { id: 6, nombre: 'Matías González' },
]

export const prestamos = [
  { id: 101, usuarioId: 1, libroId: 1, fechaPrestamo: '2026-12-01', fechaDevolucion: '2026-12-22', estado: 'Activo' },
  { id: 102, usuarioId: 2, libroId: 1, fechaPrestamo: '2026-12-05', fechaDevolucion: '2026-12-26', estado: 'Activo' },
  { id: 103, usuarioId: 3, libroId: 4, fechaPrestamo: '2026-12-03', fechaDevolucion: '2026-12-24', estado: 'Activo' },
  { id: 104, usuarioId: 4, libroId: 7, fechaPrestamo: '2026-12-02', fechaDevolucion: '2026-12-23', estado: 'Activo' },
  { id: 105, usuarioId: 5, libroId: 10, fechaPrestamo: '2026-11-30', fechaDevolucion: '2026-12-21', estado: 'Activo' },
  { id: 106, usuarioId: 6, libroId: 5, fechaPrestamo: '2026-12-04', fechaDevolucion: '2026-12-25', estado: 'Activo' },
  { id: 107, usuarioId: 1, libroId: 8, fechaPrestamo: '2026-11-01', fechaDevolucion: '2026-11-19', estado: 'Devuelto' },
  { id: 108, usuarioId: 3, libroId: 3, fechaPrestamo: '2026-11-05', fechaDevolucion: '2026-11-20', estado: 'Devuelto' },
]

// Calculamos las copias usando préstamos activos.
// Los préstamos devueltos no reducen la disponibilidad.
export function obtenerLibrosConDisponibilidad() {
  return libros.map((libro) => {
    const copiasPrestadas = prestamos.filter(
      (prestamo) =>
        prestamo.libroId === libro.id &&
        prestamo.estado === 'Activo'
    ).length

    return {
      ...libro,
      copiasPrestadas,
      copiasDisponibles: libro.copiasTotales - copiasPrestadas,
    }
  })
}

export function obtenerGeneros() {
  return [...new Set(libros.map((libro) => libro.genero))]
}

export function obtenerUsuariosConPrestamos() {
  return usuarios.map((usuario) => ({
    ...usuario,
    prestamos: prestamos
      .filter((prestamo) => prestamo.usuarioId === usuario.id)
      .map((prestamo) => ({
        ...prestamo,
        libro: libros.find(
          (libro) => libro.id === prestamo.libroId
        ),
      })),
  }))
}

export function obtenerPrestamosActivosDeLibro(libroId) {
  return prestamos
    .filter(
      (prestamo) =>
        prestamo.libroId === Number(libroId) &&
        prestamo.estado === 'Activo'
    )
    .map((prestamo) => ({
      ...prestamo,
      usuario: usuarios.find(
        (usuario) => usuario.id === prestamo.usuarioId
      ),
    }))
}
