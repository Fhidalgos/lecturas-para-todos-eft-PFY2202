import { describe, expect, test } from '@jest/globals'

import {
  libros,
  usuarios,
  prestamos,
  obtenerLibrosConDisponibilidad,
  obtenerGeneros,
  obtenerUsuariosConPrestamos,
  obtenerPrestamosActivosDeLibro,
} from './datosBiblioteca'

describe('Datos simulados de Lecturas para Todos', () => {
  test('contiene 12 libros registrados', () => {
    expect(libros).toHaveLength(12)
  })

  test('contiene 6 usuarios registrados', () => {
    expect(usuarios).toHaveLength(6)
  })

  test('contiene 8 préstamos registrados', () => {
    expect(prestamos).toHaveLength(8)
  })

  test('obtiene los cuatro géneros literarios', () => {
    expect(obtenerGeneros()).toEqual([
      'Novela',
      'Fantasía',
      'Ciencia ficción',
      'Misterio',
    ])
  })

  test('calcula correctamente las copias de El faro de papel', () => {
    const libro = obtenerLibrosConDisponibilidad().find(
      (item) => item.id === 1
    )

    expect(libro.copiasTotales).toBe(5)
    expect(libro.copiasPrestadas).toBe(2)
    expect(libro.copiasDisponibles).toBe(3)
  })

  test('los préstamos devueltos no reducen la disponibilidad', () => {
    const libro = obtenerLibrosConDisponibilidad().find(
      (item) => item.id === 8
    )

    expect(libro.copiasPrestadas).toBe(0)
    expect(libro.copiasDisponibles).toBe(3)
  })

  test('mantiene consistentes las copias de todos los libros', () => {
    const resultado = obtenerLibrosConDisponibilidad()

    resultado.forEach((libro) => {
      expect(
        libro.copiasPrestadas + libro.copiasDisponibles
      ).toBe(libro.copiasTotales)

      expect(libro.copiasDisponibles).toBeGreaterThanOrEqual(0)
      expect(libro.copiasPrestadas).toBeGreaterThanOrEqual(0)
    })
  })

  test('relaciona los préstamos con sus usuarios', () => {
    const resultado = obtenerUsuariosConPrestamos()

    expect(resultado).toHaveLength(6)

    const camila = resultado.find(
      (usuario) => usuario.id === 1
    )

    expect(camila.nombre).toBe('Camila Torres')
    expect(camila.prestamos).toHaveLength(2)
  })

  test('incluye información del libro en cada préstamo', () => {
    const resultado = obtenerUsuariosConPrestamos()

    resultado.forEach((usuario) => {
      usuario.prestamos.forEach((prestamo) => {
        expect(prestamo.libro).toBeDefined()
        expect(prestamo.libro.titulo).toBeTruthy()
        expect(prestamo.libro.autor).toBeTruthy()
        expect(prestamo.libro.isbn).toBeTruthy()
      })
    })
  })

  test('obtiene los dos préstamos activos de El faro de papel', () => {
    const resultado = obtenerPrestamosActivosDeLibro(1)

    expect(resultado).toHaveLength(2)

    expect(
      resultado.map((prestamo) => prestamo.usuario.nombre)
    ).toEqual([
      'Camila Torres',
      'Felipe Rojas',
    ])
  })

  test('devuelve un arreglo vacío para libros sin préstamos activos', () => {
    expect(
      obtenerPrestamosActivosDeLibro(6)
    ).toEqual([])
  })

  test('maneja identificadores de libros inexistentes', () => {
    expect(
      obtenerPrestamosActivosDeLibro(999)
    ).toEqual([])
  })

  test('solo cuenta préstamos activos en la disponibilidad', () => {
    const prestamosActivos = prestamos.filter(
      (prestamo) => prestamo.estado === 'Activo'
    )

    const totalCopiasPrestadas =
      obtenerLibrosConDisponibilidad().reduce(
        (total, libro) => total + libro.copiasPrestadas,
        0
      )

    expect(prestamosActivos).toHaveLength(6)
    expect(totalCopiasPrestadas).toBe(6)
  })
})
