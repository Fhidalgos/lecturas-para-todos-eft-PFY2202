import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'

import {
  obtenerLibros,
  obtenerGeneros,
  obtenerLibroPorId,
} from './librosService'

const fetchOriginal = globalThis.fetch

const librosPrueba = [
  {
    id: 1,
    titulo: 'El faro de papel',
    autor: 'Elena Morales',
    isbn: '9780000000019',
    genero: 'Novela',
    copiasTotales: 5,
    copiasPrestadas: 2,
    copiasDisponibles: 3,
  },
  {
    id: 4,
    titulo: 'La torre de cristal',
    autor: 'Andrés Vega',
    isbn: '9780000000040',
    genero: 'Fantasía',
    copiasTotales: 4,
    copiasPrestadas: 1,
    copiasDisponibles: 3,
  },
]

describe('Servicio REST de la biblioteca', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    globalThis.fetch = fetchOriginal
    jest.clearAllMocks()
  })

  // ------------------------------------
  // PRUEBAS DE OBTENER LIBROS
  // ------------------------------------

  test('obtiene correctamente los libros del catálogo', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue(librosPrueba),
    })

    const resultado = await obtenerLibros()

    expect(resultado).toEqual(librosPrueba)
    expect(resultado).toHaveLength(2)

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/libros',
      { signal: undefined }
    )
  })

  test('envía correctamente el filtro por género', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue([librosPrueba[1]]),
    })

    const resultado = await obtenerLibros({
      genero: 'Fantasía',
    })

    expect(resultado).toHaveLength(1)

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/libros?genero=Fantas%C3%ADa',
      { signal: undefined }
    )
  })

  test('permite enviar una señal de cancelación', async () => {
    const controlador = new AbortController()

    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue([]),
    })

    await obtenerLibros({
      signal: controlador.signal,
    })

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/libros',
      { signal: controlador.signal }
    )
  })

  test('acepta un listado vacío de libros', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue([]),
    })

    await expect(
      obtenerLibros()
    ).resolves.toEqual([])
  })

  test('informa cuando falla la consulta de libros', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: false,
      status: 500,
    })

    await expect(
      obtenerLibros()
    ).rejects.toThrow(
      'No se pudieron cargar los libros. Código: 500'
    )
  })

  test('rechaza una respuesta con formato incorrecto', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        mensaje: 'Datos incorrectos',
      }),
    })

    await expect(
      obtenerLibros()
    ).rejects.toThrow(
      'La API devolvió datos incorrectos.'
    )
  })

  test('propaga errores de conexión', async () => {
    globalThis.fetch.mockRejectedValue(
      new Error('Sin conexión')
    )

    await expect(
      obtenerLibros()
    ).rejects.toThrow('Sin conexión')
  })

  // ------------------------------------
  // PRUEBAS DE OBTENER GÉNEROS
  // ------------------------------------

  test('obtiene los géneros literarios', async () => {
    const generos = [
      'Novela',
      'Fantasía',
      'Ciencia ficción',
      'Misterio',
    ]

    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(generos),
    })

    const resultado = await obtenerGeneros()

    expect(resultado).toEqual(generos)

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/generos',
      { signal: undefined }
    )
  })

  test('rechaza una respuesta incorrecta de géneros', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        generos: [],
      }),
    })

    await expect(
      obtenerGeneros()
    ).rejects.toThrow(
      'La API devolvió géneros incorrectos.'
    )
  })

  test('informa cuando falla la consulta de géneros', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: false,
      status: 503,
    })

    await expect(
      obtenerGeneros()
    ).rejects.toThrow(
      'No se pudieron cargar los géneros literarios.'
    )
  })

  // ------------------------------------
  // PRUEBAS DE DETALLE DE LIBRO
  // ------------------------------------

  test('obtiene un libro mediante su identificador', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue(librosPrueba[0]),
    })

    const resultado = await obtenerLibroPorId(1)

    expect(resultado.titulo).toBe('El faro de papel')
    expect(resultado.copiasDisponibles).toBe(3)

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/libros/1',
      { signal: undefined }
    )
  })

  test('devuelve null cuando el libro no existe', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: false,
      status: 404,
    })

    await expect(
      obtenerLibroPorId(999)
    ).resolves.toBeNull()
  })

  test('informa errores al consultar el detalle del libro', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: false,
      status: 500,
    })

    await expect(
      obtenerLibroPorId(1)
    ).rejects.toThrow(
      'No se pudo consultar el libro. Código: 500'
    )
  })
})
